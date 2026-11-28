import React, { useState } from 'react';
import {
  ArrowLeft,
  Plus,
  Edit2,
  CheckCircle2,
  Trash2,
  TrendingUp,
  MapPin,
  Leaf,
  Clock,
  Sparkles,
  Search,
  Eye,
  SlidersHorizontal
} from 'lucide-react';
import { CropListing, ScreenId } from '../../types';
import { Language, TRANSLATIONS } from '../../utils/translations';

interface MyListingsScreenProps {
  crops: CropListing[];
  setCurrentScreen: (screen: ScreenId) => void;
  language: Language;
  onEditListing?: (crop: CropListing) => void;
  onDeleteListing?: (cropId: string) => void;
  onToggleStatus?: (cropId: string, newStatus: 'active' | 'sold' | 'verified') => void;
  userAvatar?: string;
  farmerName?: string;
}

export const MyListingsScreen: React.FC<MyListingsScreenProps> = ({
  crops,
  setCurrentScreen,
  language,
  onEditListing: _onEditListing,
  onDeleteListing,
  onToggleStatus: _onToggleStatus,
  userAvatar,
  farmerName = '',
}) => {
  const t = TRANSLATIONS[language];
  const [activeTab, setActiveTab] = useState<'all' | 'verified' | 'active' | 'sold'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCropModal, setSelectedCropModal] = useState<CropListing | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const myListings = crops.filter(c => c.farmerName === farmerName);

  const filteredListings = myListings.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.variety.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.cropType.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (activeTab === 'all') return matchesSearch;
    if (activeTab === 'verified') return matchesSearch && item.status === 'verified';
    if (activeTab === 'active') return matchesSearch && item.status === 'active';
    if (activeTab === 'sold') return matchesSearch && item.status === 'sold';
    return matchesSearch;
  });

  const totalQuantity = myListings.reduce((acc, c) => acc + c.quantity, 0);
  const totalValuation = myListings.reduce((acc, c) => acc + (c.quantity * c.pricePerKg), 0);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  return (
    <div className="max-w-5xl mx-auto pb-16 space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 bg-[#051d30] text-white px-5 py-3 rounded-xl shadow-xl z-50 flex items-center gap-3 animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-5 h-5 text-[#22c55e]" />
          <span className="text-sm font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setCurrentScreen('dashboard')}
            className="w-10 h-10 rounded-full bg-white border border-[#e2e8f0] flex items-center justify-center text-[#051d30] hover:bg-gray-50 transition shadow-xs cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div
            onClick={() => setCurrentScreen('profile')}
            className="w-11 h-11 rounded-2xl border-2 border-[#036c42]/20 overflow-hidden bg-emerald-50 shrink-0 shadow-xs cursor-pointer hover:border-[#036c42] transition flex items-center justify-center relative group"
            title="View & Edit Profile"
          >
            {userAvatar ? (
              <img
                src={userAvatar}
                alt={farmerName}
                className="w-full h-full object-cover group-hover:scale-105 transition"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-full h-full bg-[#036c42] text-white font-extrabold text-base flex items-center justify-center">
                {farmerName ? farmerName.charAt(0).toUpperCase() : 'F'}
              </div>
            )}
          </div>
          <div>
            <h1 className="text-xl lg:text-2xl font-bold text-[#051d30]">
              {t.myListings || 'My Crop Listings'}
            </h1>
            <p className="text-xs text-[#64748b]">
              Managing harvests for {farmerName} • APMC Verified Farm
            </p>
          </div>
        </div>

        <button
          onClick={() => setCurrentScreen('add_crop')}
          className="bg-[#036c42] hover:bg-[#025835] text-white font-semibold py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 text-sm shadow-xs transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{t.postListing}</span>
        </button>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="surface-card card-hover rounded-2xl p-4">
          <p className="text-xs font-semibold text-[#64748b] uppercase tracking-wider">Total Active Batches</p>
          <p className="text-2xl font-bold text-[#051d30] mt-1">{myListings.length} Listings</p>
          <p className="text-xs text-[#036c42] mt-1 flex items-center gap-1 font-medium">
            <CheckCircle2 className="w-3.5 h-3.5" /> 100% APMC Certified Quality
          </p>
        </div>

        <div className="surface-card card-hover rounded-2xl p-4">
          <p className="text-xs font-semibold text-[#64748b] uppercase tracking-wider">Total Available Volume</p>
          <p className="text-2xl font-bold text-[#051d30] mt-1">{totalQuantity.toLocaleString()} kg</p>
          <p className="text-xs text-[#64748b] mt-1">Across 4 harvest varieties</p>
        </div>

        <div className="surface-card card-hover rounded-2xl p-4">
          <p className="text-xs font-semibold text-[#64748b] uppercase tracking-wider">Est. Farm-Gate Valuation</p>
          <p className="text-2xl font-bold text-[#036c42] mt-1">₹{totalValuation.toLocaleString()}</p>
          <p className="text-xs text-[#64748b] mt-1">Direct buyer settlement value</p>
        </div>
      </div>

      {/* Search & Tabs */}
      <div className="surface-card rounded-2xl p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Tabs */}
          <div className="flex items-center gap-1 bg-[#f8fafc] p-1 rounded-xl border border-gray-200 text-xs font-semibold">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                activeTab === 'all' ? 'bg-white text-[#036c42] shadow-xs' : 'text-[#64748b] hover:text-[#0f172a]'
              }`}
            >
              All ({myListings.length})
            </button>
            <button
              onClick={() => setActiveTab('verified')}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                activeTab === 'verified' ? 'bg-white text-[#036c42] shadow-xs' : 'text-[#64748b] hover:text-[#0f172a]'
              }`}
            >
              APMC Verified ({myListings.filter(l => l.status === 'verified').length})
            </button>
            <button
              onClick={() => setActiveTab('active')}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                activeTab === 'active' ? 'bg-white text-[#036c42] shadow-xs' : 'text-[#64748b] hover:text-[#0f172a]'
              }`}
            >
              Active Bidding
            </button>
            <button
              onClick={() => setActiveTab('sold')}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                activeTab === 'sold' ? 'bg-white text-[#036c42] shadow-xs' : 'text-[#64748b] hover:text-[#0f172a]'
              }`}
            >
              Sold / Fulfilled
            </button>
          </div>

          {/* Search Bar */}
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search my crops..."
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-[#cbd5e1] focus:border-[#036c42] outline-none"
            />
          </div>
        </div>
      </div>

      {/* Listings Grid */}
      {filteredListings.length === 0 ? (
        <div className="surface-card rounded-2xl p-12 text-center">
          <p className="text-base font-bold text-[#051d30]">No listings found</p>
          <p className="text-xs text-[#64748b] mt-1">Try adjusting your filters or post a new crop harvest.</p>
          <button
            onClick={() => setCurrentScreen('add_crop')}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-[#036c42] text-white rounded-xl text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Crop Listing
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredListings.map((crop) => {
            return (
              <div
                key={crop.id}
                className="surface-card card-hover rounded-2xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-44 w-full bg-gray-100">
                    <img
                      src={crop.images[0]}
                      alt={crop.title}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-3 left-3 flex gap-1.5">
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-white/95 text-[#036c42] shadow-xs">
                        {crop.grade}
                      </span>
                      {crop.organic && (
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#036c42] text-white shadow-xs flex items-center gap-1">
                          <Leaf className="w-3 h-3" /> Organic
                        </span>
                      )}
                    </div>

                    <div className="absolute top-3 right-3">
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#036c42] text-white shadow-xs flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Verified
                      </span>
                    </div>

                    <div className="absolute bottom-2 right-2 px-2.5 py-0.5 rounded-md bg-black/60 text-white text-[11px] font-semibold">
                      {crop.quantity} {crop.unit} in stock
                    </div>
                  </div>

                  <div className="p-4 space-y-3">
                    <div>
                      <h3 className="text-base font-bold text-[#051d30]">{crop.title}</h3>
                      <p className="text-xs text-[#64748b] flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3.5 h-3.5 text-[#036c42]" /> {crop.location}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2 bg-[#f8fafc] p-2.5 rounded-xl border border-gray-100 text-xs">
                      <div>
                        <span className="text-[#64748b] block text-[10px] uppercase font-bold">Asking Price</span>
                        <span className="text-base font-bold text-[#036c42]">₹{crop.pricePerKg}/{crop.unit}</span>
                      </div>
                      <div>
                        <span className="text-[#64748b] block text-[10px] uppercase font-bold">APMC Benchmark</span>
                        <span className="text-sm font-semibold text-[#051d30]">₹{crop.marketBenchmarkPrice}/{crop.unit}</span>
                      </div>
                    </div>

                    <p className="text-xs text-[#475569] line-clamp-2">{crop.description}</p>
                  </div>
                </div>

                <div className="p-4 pt-0 flex items-center gap-2">
                  <button
                    onClick={() => setSelectedCropModal(crop)}
                    className="flex-1 py-2 rounded-xl bg-[#eaf4ee] text-[#036c42] hover:bg-[#d8ece0] text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" /> View Details
                  </button>

                  <button
                    onClick={() => {
                      showToast(`Boosted listing for ${crop.title}! Displaying on APMC top banner.`);
                    }}
                    className="py-2 px-3 rounded-xl border border-[#cbd5e1] hover:bg-gray-50 text-[#051d30] text-xs font-semibold flex items-center gap-1 cursor-pointer"
                    title="Promote to Top Buyers"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#fc8f34]" /> Boost
                  </button>

                  <button
                    onClick={() => {
                      if (onDeleteListing) {
                        onDeleteListing(crop.id);
                      }
                      showToast(`Listing ${crop.title} archived.`);
                    }}
                    className="p-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs transition cursor-pointer"
                    title="Delete or Archive Listing"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Details Modal */}
      {selectedCropModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white border border-[#e2e8f0] rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <h2 className="text-lg font-bold text-[#051d30]">{selectedCropModal.title}</h2>
                <p className="text-xs text-[#64748b]">ID: {selectedCropModal.id} • {selectedCropModal.variety}</p>
              </div>
              <button
                onClick={() => setSelectedCropModal(null)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 flex items-center justify-center font-bold text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs text-[#334155]">
              <div className="h-44 w-full rounded-xl overflow-hidden bg-gray-100">
                <img
                  src={selectedCropModal.images[0]}
                  alt={selectedCropModal.title}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 bg-[#f8fafc] p-3 rounded-xl">
                <div>
                  <span className="text-[#64748b] block font-bold">Quantity Available:</span>
                  <span className="text-sm font-bold text-[#051d30]">{selectedCropModal.quantity} {selectedCropModal.unit}</span>
                </div>
                <div>
                  <span className="text-[#64748b] block font-bold">Price per Unit:</span>
                  <span className="text-sm font-bold text-[#036c42]">₹{selectedCropModal.pricePerKg} / {selectedCropModal.unit}</span>
                </div>
                <div>
                  <span className="text-[#64748b] block font-bold">APMC Market Hub:</span>
                  <span className="font-semibold">{selectedCropModal.apmcMandi || 'Nashik APMC'}</span>
                </div>
                <div>
                  <span className="text-[#64748b] block font-bold">Moisture Level:</span>
                  <span className="font-semibold">{selectedCropModal.moisturePercentage || 12}% (Standard Dry)</span>
                </div>
              </div>

              <div>
                <span className="text-[#64748b] font-bold block mb-1">Harvest & Crop Notes:</span>
                <p className="bg-gray-50 p-2.5 rounded-lg border border-gray-200 leading-relaxed">
                  {selectedCropModal.description}
                </p>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => {
                  setSelectedCropModal(null);
                  setCurrentScreen('offers');
                }}
                className="flex-1 py-2.5 rounded-xl bg-[#036c42] text-white font-bold text-xs hover:bg-[#025835] transition cursor-pointer"
              >
                View Incoming Offers For This Crop
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
