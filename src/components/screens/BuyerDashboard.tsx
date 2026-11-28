import React from 'react';
import {
  Store,
  HandCoins,
  ShieldCheck,
  Search,
  ArrowRight,
  TrendingUp,
  MapPin,
  Leaf,
  CheckCircle2,
  Package,
  Clock,
  Sparkles,
  Users
} from 'lucide-react';
import { CropListing, Offer, TradeOrder, ScreenId } from '../../types';
import { Language, TRANSLATIONS } from '../../utils/translations';

interface BuyerDashboardProps {
  crops: CropListing[];
  offers: Offer[];
  orders: TradeOrder[];
  setCurrentScreen: (screen: ScreenId) => void;
  language: Language;
  onOpenSendOffer: (crop: CropListing) => void;
}

export const BuyerDashboard: React.FC<BuyerDashboardProps> = ({
  crops,
  offers,
  orders,
  setCurrentScreen,
  language,
  onOpenSendOffer,
}) => {
  const t = TRANSLATIONS[language];

  // Key stats
  const activeBids = offers.filter(o => o.status === 'pending' || o.status === 'countered').length;
  const lockedEscrow = orders
    .filter(o => o.escrowStatus !== 'Payment Released to Farmer')
    .reduce((acc, o) => acc + o.totalAmount, 0);
  const completedOrders = orders.filter(o => o.escrowStatus === 'Payment Released to Farmer');
  const procuredTons = completedOrders.reduce((acc, o) => acc + o.quantity, 0) / 1000;

  // Fresh arrivals (top 4 Maharashtra crops)
  const featuredCrops = crops.slice(0, 4);

  return (
    <div className="max-w-5xl mx-auto pb-16 space-y-6">
      {/* Buyer Welcome Banner */}
      <div className="bg-[#173c2f] text-white rounded-2xl p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border border-[#315b45] relative overflow-hidden">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#c6df62] text-[#173c2f]">
              Institutional Buyer Desk
            </span>
            <span className="text-xs text-gray-300">Fresh Foods Pvt Ltd • Pune</span>
          </div>
          <h1 className="text-xl md:text-2xl font-bold tracking-tight">
            Direct Farm-Gate Procurement Dashboard
          </h1>
          <p className="text-xs text-gray-300 max-w-xl leading-relaxed">
            Source high-grade Maharashtra harvests directly from verified farmers with APMC quality verification and automated escrow settlement.
          </p>
        </div>

        <button
          onClick={() => setCurrentScreen('marketplace')}
          className="bg-[#c6df62] hover:bg-[#d3e795] text-[#173c2f] font-bold py-2.5 px-5 rounded-xl flex items-center gap-2 text-xs shadow-sm transition cursor-pointer whitespace-nowrap"
        >
          <Store className="w-4 h-4" />
          <span>Browse All Crops</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div 
          onClick={() => setCurrentScreen('offers')}
          className="surface-card card-hover rounded-2xl p-4 cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-[#64748b]">Active Bids & Offers</p>
            <HandCoins className="w-4 h-4 text-[#036c42]" />
          </div>
          <p className="text-2xl font-bold text-[#051d30] mt-2">{activeBids}</p>
          <p className="text-[11px] text-[#036c42] font-semibold mt-1 flex items-center gap-1">
            <Clock className="w-3 h-3" /> Needs Attention
          </p>
        </div>

        <div 
          onClick={() => setCurrentScreen('orders')}
          className="surface-card card-hover rounded-2xl p-4 cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-[#64748b]">Escrow Protected</p>
            <ShieldCheck className="w-4 h-4 text-[#22c55e]" />
          </div>
          <p className="text-2xl font-bold text-[#051d30] mt-2">₹{lockedEscrow.toLocaleString()}</p>
          <p className="text-[11px] text-[#22c55e] font-semibold mt-1 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> APMC Secured
          </p>
        </div>

        <div 
          onClick={() => setCurrentScreen('orders')}
          className="surface-card card-hover rounded-2xl p-4 cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-[#64748b]">Total Procured</p>
            <Package className="w-4 h-4 text-[#0284c7]" />
          </div>
          <p className="text-2xl font-bold text-[#051d30] mt-2">{procuredTons.toFixed(1)} MT</p>
          <p className="text-[11px] text-[#64748b] mt-1">This harvest cycle</p>
        </div>

        <div 
          onClick={() => setCurrentScreen('market_prices')}
          className="surface-card card-hover rounded-2xl p-4 cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-[#64748b]">Mandi Price Index</p>
            <TrendingUp className="w-4 h-4 text-[#fc8f34]" />
          </div>
          <p className="text-2xl font-bold text-[#051d30] mt-2">+4.8%</p>
          <p className="text-[11px] text-[#036c42] font-semibold mt-1">Nashik APMC Baseline</p>
        </div>
      </div>

      {/* Quick Search Jump */}
      <div 
        onClick={() => setCurrentScreen('marketplace')}
        className="surface-card card-hover rounded-2xl p-3.5 flex items-center justify-between cursor-pointer"
      >
        <div className="flex items-center gap-3 text-sm text-gray-500">
          <Search className="w-4 h-4 text-[#036c42]" />
          <span>Quick Search: Grape (Thompson Seedless), Indrayani Rice, Nashik Onion, Solapur Pomegranate...</span>
        </div>
        <span className="text-xs font-bold text-[#036c42] bg-[#eaf4ee] px-3 py-1.5 rounded-lg flex items-center gap-1">
          Open Search <ArrowRight className="w-3.5 h-3.5" />
        </span>
      </div>

      {/* Featured Maharashtra Harvests */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#051d30]">Fresh Maharashtra Farm Harvests</h2>
            <p className="text-xs text-[#64748b]">Verified direct farm batches with guaranteed grade compliance</p>
          </div>
          <button
            onClick={() => setCurrentScreen('marketplace')}
            className="text-xs font-bold text-[#036c42] hover:underline flex items-center gap-1 cursor-pointer"
          >
            View All ({crops.length}) <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {featuredCrops.map((crop) => (
            <div
              key={crop.id}
              className="surface-card card-hover rounded-2xl overflow-hidden flex flex-col justify-between group"
            >
              <div>
                <div className="relative h-36 w-full bg-gray-100 overflow-hidden">
                  <img
                    src={crop.images[0]}
                    alt={crop.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-2 left-2 flex gap-1">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/95 text-[#036c42] shadow-xs">
                      {crop.grade}
                    </span>
                    {crop.organic && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#036c42] text-white shadow-xs">
                        Organic
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-3.5 space-y-2">
                  <h3 className="text-sm font-bold text-[#051d30] line-clamp-1 group-hover:text-[#036c42] transition">
                    {crop.title}
                  </h3>
                  <p className="text-[11px] text-[#64748b] flex items-center gap-1 truncate">
                    <MapPin className="w-3 h-3 text-[#036c42] shrink-0" /> {crop.location}
                  </p>

                  <div className="flex items-center justify-between bg-[#f8fafc] p-2 rounded-lg text-xs">
                    <div>
                      <span className="text-[10px] text-gray-500 uppercase block font-bold">Rate</span>
                      <span className="font-bold text-[#036c42]">₹{crop.pricePerKg}/{crop.unit}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-gray-500 uppercase block font-bold">Volume</span>
                      <span className="font-semibold text-[#051d30]">{crop.quantity} {crop.unit}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-3.5 pt-0">
                <button
                  onClick={() => onOpenSendOffer(crop)}
                  className="w-full py-2 rounded-xl bg-[#036c42] hover:bg-[#025835] text-white text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer"
                >
                  <HandCoins className="w-3.5 h-3.5" /> Make Offer
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Active Bids & Standing Offers Table */}
      <div className="bg-white border border-[#e2e8f0] rounded-2xl p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-[#051d30]">Active Bids & Negotiations</h2>
            <p className="text-xs text-[#64748b]">Track current farmer counter-offers and accepted deals</p>
          </div>
          <button
            onClick={() => setCurrentScreen('offers')}
            className="text-xs font-bold text-[#036c42] hover:underline cursor-pointer"
          >
            Manage Bids ({offers.length})
          </button>
        </div>

        <div className="space-y-3">
          {offers.map((offer) => (
            <div
              key={offer.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 bg-[#f8fafc] rounded-xl border border-gray-100 gap-3"
            >
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-[#051d30]">{offer.cropTitle}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    offer.status === 'accepted' ? 'bg-[#dcfce7] text-[#15803d]' :
                    offer.status === 'countered' ? 'bg-[#e0f2fe] text-[#0369a1]' :
                    'bg-[#fef3c7] text-[#92400e]'
                  }`}>
                    {offer.status.toUpperCase()}
                  </span>
                </div>
                <p className="text-xs text-[#64748b]">
                  {offer.quantity} {offer.unit} • Offered: <strong>₹{offer.offerPricePerKg}/{offer.unit}</strong>
                  {offer.counterPrice && <span className="text-[#0284c7] font-bold ml-1"> (Farmer Counter: ₹{offer.counterPrice})</span>}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentScreen('messages')}
                  className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-white cursor-pointer"
                >
                  Chat
                </button>
                <button
                  onClick={() => setCurrentScreen('offers')}
                  className="px-3 py-1.5 rounded-lg bg-[#036c42] text-white text-xs font-bold hover:bg-[#025835] cursor-pointer"
                >
                  View Details
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
