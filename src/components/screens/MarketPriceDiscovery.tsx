import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Search,
  Filter,
  TrendingUp,
  MapPin,
  Clock,
  Sparkles,
  Info,
  RefreshCw,
  Building2,
  CheckCircle2,
  Calculator,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { ScreenId } from '../../types';
import { Language } from '../../utils/translations';
import { api } from '../../services/api';
import { PriceForecastWidget } from '../PriceForecastWidget';
import { PriceBreakdownCalculator } from '../PriceBreakdownCalculator';

interface MarketPriceDiscoveryProps {
  setCurrentScreen: (screen: ScreenId) => void;
  language: Language;
  locationName?: string;
  currentLocation?: string;
}

type CropCategory = 'Tomato' | 'Onion' | 'Grapes' | 'Wheat' | 'Rice' | 'Soybean' | 'Garlic' | 'Chilli';

interface MarketPriceRecord {
  id: string;
  commodity: string;
  variety: string;
  mandiName: string;
  district: string;
  state: string;
  minPrice: number;
  maxPrice: number;
  modalPrice: number;
  minPriceQuintal?: number;
  maxPriceQuintal?: number;
  modalPriceQuintal?: number;
  gradeAPrice: number;
  gradeBPrice: number;
  gradeCPrice: number;
  trend: 'up' | 'down' | 'stable';
  changePercent: number;
  arrivalsTonnes: number;
  dataSource?: string;
  isLiveSynced?: boolean;
  dateRecorded: string;
  lastSyncedAt?: string;
}

const CROP_ICONS: Record<CropCategory, string> = {
  Tomato: '🍅',
  Onion: '🧅',
  Grapes: '🍇',
  Wheat: '🌾',
  Rice: '🌾',
  Soybean: '🫘',
  Garlic: '🧄',
  Chilli: '🌶️',
};

export const MarketPriceDiscovery: React.FC<MarketPriceDiscoveryProps> = ({
  setCurrentScreen,
  language,
  locationName,
  currentLocation,
}) => {
  const displayLocation = locationName || currentLocation || 'Nashik, MH';
  const [selectedCrop, setSelectedCrop] = useState<CropCategory>('Tomato');
  const [activeTab, setActiveTab] = useState<'live_mandi' | 'ai_forecast' | 'price_calculator'>('live_mandi');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('All');
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [timeframe, setTimeframe] = useState<'7d' | '30d'>('30d');
  
  // Real-time backend state
  const [marketPrices, setMarketPrices] = useState<MarketPriceRecord[]>([]);
  const [chartData, setChartData] = useState<Array<{ date: string; price: number; gradeA?: number; gradeB?: number; gradeC?: number }>>([]);
  const [dataSource, setDataSource] = useState<string>('AGMARKNET / data.gov.in (Government of India)');
  const [lastUpdatedTime, setLastUpdatedTime] = useState<string>('Just now');
  const [isLiveSynced, setIsLiveSynced] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  // Fetch prices on crop or filter change
  const fetchPrices = async (refresh: boolean = false) => {
    if (refresh) setIsSyncing(true);
    try {
      const res: any = await api.getMarketPrices({
        commodity: selectedCrop,
        district: selectedDistrict !== 'All' ? selectedDistrict : '',
        refresh: refresh ? 'true' : 'false',
      });

      if (res && res.success && res.marketPrices) {
        setMarketPrices(res.marketPrices);
        if (res.source) setDataSource(res.source);
        if (res.isLive !== undefined) setIsLiveSynced(res.isLive);
        if (res.lastUpdated) {
          const date = new Date(res.lastUpdated);
          const formattedDate = date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' });
          const formattedTime = date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
          setLastUpdatedTime(`${formattedDate}, ${formattedTime}`);
        }
      }
    } catch (err) {
      console.error('Failed to load market prices from API:', err);
    } finally {
      setIsLoading(false);
      setIsSyncing(false);
    }
  };

  // Fetch history chart data
  const fetchHistory = async () => {
    try {
      const days = timeframe === '30d' ? 30 : 7;
      const res: any = await api.getMarketPriceHistory(selectedCrop, days);
      if (res && res.success && res.history) {
        setChartData(res.history);
      }
    } catch (err) {
      console.error('Failed to load market price history:', err);
    }
  };

  useEffect(() => {
    fetchPrices();
    fetchHistory();
  }, [selectedCrop, selectedDistrict]);

  useEffect(() => {
    fetchHistory();
  }, [timeframe]);

  // Find primary record for selected crop (prefer Nashik if available)
  const matchingPrices = marketPrices.filter(p => 
    p.commodity.toLowerCase().includes(selectedCrop.toLowerCase()) || 
    selectedCrop.toLowerCase().includes(p.commodity.toLowerCase())
  );

  const primaryRecord = matchingPrices.find(p => p.district.toLowerCase() === 'nashik') || matchingPrices[0] || {
    minPrice: 24,
    maxPrice: 38,
    modalPrice: 32,
    minPriceQuintal: 2400,
    maxPriceQuintal: 3800,
    modalPriceQuintal: 3200,
    gradeAPrice: 36,
    gradeBPrice: 32,
    gradeCPrice: 26,
    trend: 'up' as const,
    changePercent: 5.4,
    mandiName: 'Nashik APMC Main Yard',
    district: 'Nashik',
    state: 'Maharashtra',
    arrivalsTonnes: 145,
  };

  // Filtered regional mandis
  const filteredRegionalMandis = marketPrices.filter(p => {
    const matchesCrop = p.commodity.toLowerCase().includes(selectedCrop.toLowerCase()) || 
                        selectedCrop.toLowerCase().includes(p.commodity.toLowerCase());
    const matchesSearch = searchQuery 
      ? p.mandiName.toLowerCase().includes(searchQuery.toLowerCase()) || p.district.toLowerCase().includes(searchQuery.toLowerCase())
      : true;
    const matchesDistrict = selectedDistrict !== 'All' ? p.district.toLowerCase() === selectedDistrict.toLowerCase() : true;
    return matchesCrop && matchesSearch && matchesDistrict;
  });

  return (
    <div className="max-w-4xl mx-auto pb-16 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setCurrentScreen('dashboard')}
            className="w-10 h-10 rounded-xl bg-white border border-[#e4e8dd] flex items-center justify-center text-[#24352a] hover:bg-[#f7f8f3] transition shadow-xs cursor-pointer"
            title="Back to Dashboard"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl lg:text-2xl font-bold text-[#051d30]">
                Market Price Discovery
              </h1>
              <span className="bg-[#eaf4ee] text-[#036c42] px-2 py-0.5 rounded-full text-[11px] font-bold border border-[#b8dfcb] flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-[#036c42]" />
                Govt AGMARKNET Live
              </span>
            </div>
            <p className="text-xs text-[#64748b]">
              Official Government of India daily Mandi benchmark prices & 30-day historical trends
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => fetchPrices(true)}
            disabled={isSyncing}
            className="px-3 py-1.5 rounded-lg border border-[#cce5ff] bg-[#edf4ff] text-[#006397] hover:bg-[#e0f0ff] text-xs font-bold flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
            title="Synchronize latest prices with AGMARKNET API"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Syncing...' : 'Sync AGMARKNET'}</span>
          </button>
          <div className="bg-[#f8fafc] text-[#64748b] px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 border border-[#e2e8f0]">
            <Clock className="w-3.5 h-3.5 text-[#006397]" />
            <span>Updated {lastUpdatedTime}</span>
          </div>
        </div>
      </div>

      {/* Prominent Tab Switcher matching core differentiators */}
      <div className="surface-card flex p-1.5 rounded-2xl gap-2">
        <button
          onClick={() => setActiveTab('live_mandi')}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition cursor-pointer flex items-center justify-center gap-2 ${
            activeTab === 'live_mandi'
              ? 'bg-[#173c2f] text-white shadow-xs'
              : 'text-gray-600 hover:bg-gray-50'
          }`}
        >
          <span>🌾 Live Mandi Prices (AGMARKNET)</span>
        </button>
        <button
          onClick={() => setActiveTab('ai_forecast')}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition cursor-pointer flex items-center justify-center gap-2 ${
            activeTab === 'ai_forecast'
              ? 'bg-[#173c2f] text-white shadow-xs'
              : 'text-gray-600 hover:bg-gray-50'
          }`}
        >
          <span>📈 AI Forecast & "Sell vs Wait"</span>
        </button>
        <button
          onClick={() => setActiveTab('price_calculator')}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition cursor-pointer flex items-center justify-center gap-2 ${
            activeTab === 'price_calculator'
              ? 'bg-[#173c2f] text-white shadow-xs'
              : 'text-gray-600 hover:bg-gray-50'
          }`}
        >
          <span>💰 Middleman vs Direct Calculator</span>
        </button>
      </div>

      {activeTab === 'ai_forecast' ? (
        <PriceForecastWidget language={language} />
      ) : activeTab === 'price_calculator' ? (
        <PriceBreakdownCalculator language={language} />
      ) : (
        <>
          {/* Search & Filter bar */}
          <div className="flex items-center gap-3 relative">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by mandi name or district (e.g. Lasalgaon, Pimpalgaon, Nashik)..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#cbd5e1] bg-white text-sm text-[#051d30] focus:border-[#036c42] outline-none shadow-xs"
          />
        </div>
        
        <div className="relative">
          <button 
            onClick={() => setShowFilterDropdown(!showFilterDropdown)}
            className={`px-4 py-2.5 rounded-xl border ${selectedDistrict !== 'All' ? 'border-[#036c42] bg-[#eaf4ee] text-[#036c42]' : 'border-[#cbd5e1] bg-white text-[#334155]'} hover:bg-gray-50 text-xs font-bold flex items-center gap-2 shadow-xs cursor-pointer`}
          >
            <Filter className="w-4 h-4 text-[#036c42]" />
            <span>{selectedDistrict === 'All' ? 'District' : selectedDistrict}</span>
          </button>

          {showFilterDropdown && (
            <div className="absolute right-0 mt-2 w-48 bg-white border border-[#e2e8f0] rounded-xl shadow-lg z-20 py-1 text-xs">
              <div className="px-3 py-1.5 font-bold text-[#64748b] border-b border-gray-100">Select District</div>
              {['All', 'Nashik', 'Pune', 'Solapur', 'Latur', 'Thane'].map((d) => (
                <button
                  key={d}
                  onClick={() => {
                    setSelectedDistrict(d);
                    setShowFilterDropdown(false);
                  }}
                  className={`w-full text-left px-3 py-2 hover:bg-gray-50 cursor-pointer ${selectedDistrict === d ? 'font-bold text-[#036c42] bg-[#eaf4ee]' : 'text-[#334155]'}`}
                >
                  {d === 'All' ? 'All Districts' : d}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Crop Selection Horizontal Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {(['Tomato', 'Onion', 'Grapes', 'Wheat', 'Rice', 'Soybean', 'Garlic', 'Chilli'] as const).map((crop) => {
          const isActive = selectedCrop === crop;
          return (
            <button
              key={crop}
              onClick={() => setSelectedCrop(crop)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer flex items-center gap-2 ${
                isActive
                  ? 'bg-[#036c42] text-white shadow-sm ring-2 ring-[#036c42]/20'
                  : 'bg-white border border-[#e2e8f0] text-[#334155] hover:bg-gray-50'
              }`}
            >
              <span>{CROP_ICONS[crop]}</span>
              <span>{crop}</span>
            </button>
          );
        })}
      </div>

      {/* Prominent Price Display Card */}
      <div className="surface-card rounded-2xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#64748b] mb-1">
            <span>Official APMC Mandi Modal Rate</span>
            <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
            <span className="text-[#036c42]">{primaryRecord.mandiName}</span>
            {primaryRecord.variety && (
              <span className="bg-[#f1f5f9] text-[#475569] text-[10px] px-2 py-0.5 rounded font-medium normal-case">
                Var: {primaryRecord.variety}
              </span>
            )}
          </div>
          <div className="flex items-baseline gap-3">
            <span className="text-4xl lg:text-5xl font-extrabold text-[#036c42] tracking-tight">
              ₹{primaryRecord.modalPrice}
            </span>
            <span className="text-base font-semibold text-[#64748b]">/ kg</span>
            <span className="text-xs font-bold text-[#036c42] bg-[#eaf4ee] px-2.5 py-1 rounded-full flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" />
              +{primaryRecord.changePercent}% today
            </span>
          </div>
          <p className="text-xs text-[#64748b] mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>Arrivals: <strong className="text-[#051d30]">{primaryRecord.arrivalsTonnes} Tonnes</strong></span>
            <span>•</span>
            <span>Quintal Rate: <strong className="text-[#051d30]">₹{primaryRecord.modalPriceQuintal || primaryRecord.modalPrice * 100} / Qtl</strong></span>
            <span>•</span>
            <span>Arrival Date: <strong className="text-[#051d30]">{primaryRecord.dateRecorded}</strong></span>
          </p>
        </div>

        {/* Small indicators row */}
        <div className="grid grid-cols-3 gap-3 border-t md:border-t-0 md:border-l border-gray-100 pt-4 md:pt-0 md:pl-6">
          <div className="bg-[#f8fafc] p-3 rounded-xl text-center">
            <div className="text-[11px] text-[#64748b] font-medium">Min Rate</div>
            <div className="text-base font-bold text-[#051d30] mt-0.5">₹{primaryRecord.minPrice}/kg</div>
            <div className="text-[10px] text-[#94a3b8]">₹{primaryRecord.minPriceQuintal || primaryRecord.minPrice * 100}/Qtl</div>
          </div>
          <div className="bg-[#f8fafc] p-3 rounded-xl text-center">
            <div className="text-[11px] text-[#64748b] font-medium">Modal (Avg)</div>
            <div className="text-base font-bold text-[#036c42] mt-0.5">₹{primaryRecord.modalPrice}/kg</div>
            <div className="text-[10px] text-[#94a3b8]">₹{primaryRecord.modalPriceQuintal || primaryRecord.modalPrice * 100}/Qtl</div>
          </div>
          <div className="bg-[#f8fafc] p-3 rounded-xl text-center">
            <div className="text-[11px] text-[#64748b] font-medium">Max Rate</div>
            <div className="text-base font-bold text-[#051d30] mt-0.5">₹{primaryRecord.maxPrice}/kg</div>
            <div className="text-[10px] text-[#94a3b8]">₹{primaryRecord.maxPriceQuintal || primaryRecord.maxPrice * 100}/Qtl</div>
          </div>
        </div>
      </div>

      {/* Price Trend Chart with Time Toggle */}
      <div className="surface-card rounded-2xl p-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-bold text-[#051d30]">
              {selectedCrop} Price Trajectory (APMC Historical)
            </h2>
            <p className="text-xs text-[#64748b]">Government daily weighted mandi transaction clearing rates</p>
          </div>

          <div className="flex items-center bg-[#f1f5f9] p-1 rounded-lg text-xs font-bold">
            <button
              onClick={() => setTimeframe('7d')}
              className={`px-3 py-1 rounded-md transition cursor-pointer ${
                timeframe === '7d' ? 'bg-white text-[#036c42] shadow-xs' : 'text-[#64748b]'
              }`}
            >
              7 Days
            </button>
            <button
              onClick={() => setTimeframe('30d')}
              className={`px-3 py-1 rounded-md transition cursor-pointer ${
                timeframe === '30d' ? 'bg-white text-[#036c42] shadow-xs' : 'text-[#64748b]'
              }`}
            >
              30 Days
            </button>
          </div>
        </div>

        <div className="h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
              <defs>
                <linearGradient id="cropPriceGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#315b2d" stopOpacity={0.22} />
                  <stop offset="95%" stopColor="#315b2d" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="date" tickLine={false} axisLine={{ stroke: '#e2e8f0' }} tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <YAxis tickLine={false} axisLine={false} tickFormatter={(val) => `₹${val}`} tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <Tooltip 
                formatter={(value: any) => [`₹${value}/kg`, `${selectedCrop} Modal Price`]}
                contentStyle={{ backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }}
              />
              <Area type="monotone" dataKey="price" stroke="#315b2d" strokeWidth={3} fillOpacity={1} fill="url(#cropPriceGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Regional Mandi Price Comparison */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#334155] flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#006397]" />
            Regional Mandi Price Comparison ({selectedCrop})
          </h2>
          <span className="text-xs text-[#64748b]">
            Showing {filteredRegionalMandis.length} APMC yards in Maharashtra
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredRegionalMandis.map((m) => (
            <div
              key={m.id}
              className={`surface-card card-hover rounded-xl p-4 transition ${
                m.district.toLowerCase() === 'nashik'
                  ? 'border-l-4 border-l-[#87a943]'
                  : ''
              }`}
            >
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-bold text-[#051d30] truncate">{m.mandiName}</span>
                {m.district.toLowerCase() === 'nashik' ? (
                  <span className="text-[10px] font-bold text-[#036c42] bg-[#eaf4ee] px-1.5 py-0.5 rounded">
                    Nashik Hub
                  </span>
                ) : (
                  <span className="text-[10px] font-medium text-[#64748b] bg-gray-100 px-1.5 py-0.5 rounded">
                    {m.commodity}
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between text-[11px] text-[#64748b]">
                <span>{m.district}, {m.state}</span>
                {m.variety && <span className="text-[10px] text-[#475569] font-medium truncate max-w-[120px]">{m.variety}</span>}
              </div>

              <div className="flex items-baseline justify-between mt-2 pt-2 border-t border-gray-100">
                <div>
                  <div className="text-[10px] text-[#64748b]">Modal Price</div>
                  <div className="text-xl font-extrabold text-[#051d30]">₹{m.modalPrice}/kg</div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] text-[#64748b]">Range (Min - Max)</div>
                  <div className="text-xs font-bold text-[#334155]">₹{m.minPrice} - ₹{m.maxPrice}</div>
                </div>
              </div>

              <div className="flex items-center justify-between mt-2 text-[11px]">
                <span className="text-[#036c42] font-semibold">+{m.changePercent}% vs yesterday</span>
                <span className="text-[#64748b]">
                  {m.dateRecorded ? `${m.dateRecorded} • ` : ''}{m.arrivalsTonnes} T
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Price by Quality Section */}
      <div className="space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wider text-[#334155] flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#fc8f34]" />
          APMC Benchmark by Quality Grade ({selectedCrop})
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="surface-card rounded-2xl p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#eaf4ee] text-[#036c42]">
                Grade A - Premium
              </span>
              <span className="text-xs text-gray-500 font-medium">Export Std</span>
            </div>
            <div className="text-2xl font-bold text-[#036c42]">₹{primaryRecord.gradeAPrice}/kg</div>
            <p className="text-xs text-[#64748b] mt-1">Uniform size, high brix/density, zero blemish</p>
          </div>

          <div className="surface-card rounded-2xl p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#edf4ff] text-[#006397]">
                Grade B - Standard
              </span>
              <span className="text-xs text-gray-500 font-medium">Retail Std</span>
            </div>
            <div className="text-2xl font-bold text-[#006397]">₹{primaryRecord.gradeBPrice}/kg</div>
            <p className="text-xs text-[#64748b] mt-1">Good quality for supermarkets & mandi bulk</p>
          </div>

          <div className="surface-card rounded-2xl p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-700">
                Grade C - Economy
              </span>
              <span className="text-xs text-gray-500 font-medium">Processing</span>
            </div>
            <div className="text-2xl font-bold text-gray-800">₹{primaryRecord.gradeCPrice}/kg</div>
            <p className="text-xs text-[#64748b] mt-1">Commercial puree & spice grinding batches</p>
          </div>
        </div>
      </div>

      {/* Government Data Integration Footer */}
      <div className="bg-[#edf4ff] border border-[#cce5ff] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#006397]">
        <div className="flex items-start gap-3">
          <Building2 className="w-5 h-5 shrink-0 mt-0.5 text-[#006397]" />
          <div>
            <p className="font-bold">Data Source: {dataSource}</p>
            <p className="text-[11px] text-[#004b73] mt-0.5">
              Real-time daily mandi prices from Directorate of Marketing & Inspection (DMI), Ministry of Agriculture & Farmers Welfare, Government of India. Synced with APMC Mandis (Lasalgaon, Pimpalgaon, Nashik, Pune, Solapur, Latur, Vashi) under e-NAM.
            </p>
            <p className="text-[10px] text-[#006397] font-semibold mt-1">
              Last Updated: <span className="font-bold text-[#004b73]">{lastUpdatedTime}</span> • Auto-cache TTL: 30 min
            </p>
          </div>
        </div>
        <div className="text-[11px] sm:text-right shrink-0">
          <span className="bg-white text-[#006397] px-2.5 py-1 rounded-md border border-[#b8daff] font-bold shadow-2xs">
            {isLiveSynced ? '● Live AGMARKNET Synced' : '● Official Dataset (Cached)'}
          </span>
        </div>
      </div>
        </>
      )}
    </div>
  );
};
