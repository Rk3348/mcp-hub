import React, { useState } from 'react';
import {
  ArrowLeft,
  Search,
  SlidersHorizontal,
  Star,
  MapPin,
  Leaf,
  ChevronRight,
  Sparkles,
  ShoppingBag,
  Info,
} from 'lucide-react';
import { CropListing, ScreenId } from '../../types';
import { Language } from '../../utils/translations';

interface BuyerSearchCropsProps {
  crops: CropListing[];
  setCurrentScreen: (screen: ScreenId) => void;
  language: Language;
  onOpenSendOffer: (crop: CropListing) => void;
  onSelectCropDetails?: (crop: CropListing) => void;
  userAvatar?: string;
  farmerName?: string;
}

export const BuyerSearchCrops: React.FC<BuyerSearchCropsProps> = ({
  crops,
  setCurrentScreen,
  onOpenSendOffer,
  onSelectCropDetails: _onSelectCropDetails,
  userAvatar,
  farmerName,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('All');
  const [selectedGrade, setSelectedGrade] = useState<string>('All');
  const [organicOnly, setOrganicOnly] = useState(false);
  const [priceMax, setPriceMax] = useState(150);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedCropModal, setSelectedCropModal] = useState<CropListing | null>(null);

  const filteredCrops = crops.filter((crop) => {
    const matchesSearch = crop.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      crop.farmerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      crop.location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = selectedType === 'All' || crop.cropType === selectedType;
    const matchesGrade = selectedGrade === 'All' || crop.grade === selectedGrade;
    const matchesOrganic = !organicOnly || crop.organic;
    const matchesPrice = crop.pricePerKg <= priceMax;
    return matchesSearch && matchesType && matchesGrade && matchesOrganic && matchesPrice;
  });

  return (
    <div className="max-w-5xl mx-auto pb-16 space-y-6">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setCurrentScreen('dashboard')}
            className="w-10 h-10 rounded-xl bg-white border border-[#e4e8dd] flex items-center justify-center text-[#24352a] hover:bg-[#f7f8f3] transition shadow-xs cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-xl lg:text-2xl font-bold text-[#051d30]">
              Marketplace & Crop Listings
            </h1>
            <p className="text-xs text-[#64748b]">
              Browse verified farm-gate inventory with transparent APMC pricing benchmarks
            </p>
          </div>
        </div>

        <button
          onClick={() => setCurrentScreen('add_crop')}
          className="hidden sm:flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#036c42] text-white text-xs font-bold shadow-xs hover:bg-[#025835] transition cursor-pointer"
        >
          + Add My Crop
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="surface-card rounded-2xl p-4 space-y-3">
        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by crop, farmer name, variety, or district..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#cbd5e1] text-sm text-[#051d30] focus:border-[#036c42] outline-none"
            />
          </div>

          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`px-4 py-2.5 rounded-xl border text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
              showFilters
                ? 'bg-[#eaf4ee] border-[#036c42] text-[#036c42]'
                : 'border-[#cbd5e1] hover:bg-gray-50 text-[#334155]'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Filters {organicOnly || selectedType !== 'All' || selectedGrade !== 'All' ? '(Active)' : ''}</span>
          </button>
        </div>

        {/* Collapsible Advanced Filters */}
        {showFilters && (
          <div className="pt-3 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs animate-in fade-in">
            <div>
              <label className="block font-bold text-[#475569] mb-1.5">Crop Type</label>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="w-full p-2 rounded-lg border border-[#cbd5e1] bg-white font-medium"
              >
                <option value="All">All Crops</option>
                <option value="Tomato">Tomato (टोमॅटो)</option>
                <option value="Onion">Onion (कांदा)</option>
                <option value="Grapes">Grapes (द्राक्षे)</option>
                <option value="Rice">Rice (भात / तांदूळ)</option>
                <option value="Wheat">Wheat (गहू)</option>
                <option value="Pomegranate">Pomegranate (डाळिंब)</option>
                <option value="Chilli">Chilli (मिरची)</option>
                <option value="Soybean">Soybean (सोयाबीन)</option>
                <option value="Garlic">Garlic (लसूण)</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-[#475569] mb-1.5">Quality Grade</label>
              <select
                value={selectedGrade}
                onChange={(e) => setSelectedGrade(e.target.value)}
                className="w-full p-2 rounded-lg border border-[#cbd5e1] bg-white font-medium"
              >
                <option value="All">All Grades</option>
                <option value="Grade A">Grade A - Export / Super Premium</option>
                <option value="Grade B">Grade B - Mandi Standard</option>
                <option value="Grade C">Grade C - Processing / Puree</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-[#475569] mb-1.5">
                Max Price: ₹{priceMax}/kg
              </label>
              <input
                type="range"
                min={20}
                max={160}
                step={5}
                value={priceMax}
                onChange={(e) => setPriceMax(Number(e.target.value))}
                className="w-full accent-[#036c42]"
              />
            </div>

            <div className="flex items-center pt-5">
              <label className="flex items-center gap-2 cursor-pointer font-bold text-[#051d30]">
                <input
                  type="checkbox"
                  checked={organicOnly}
                  onChange={(e) => setOrganicOnly(e.target.checked)}
                  className="w-4 h-4 accent-[#036c42] rounded"
                />
                <Leaf className="w-3.5 h-3.5 text-[#036c42]" />
                Organic Certified Only
              </label>
            </div>
          </div>
        )}
      </div>

      {/* Quick Crop Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs font-semibold no-scrollbar">
        {[
          { id: 'All', label: 'All Crops' },
          { id: 'Grapes', label: '🍇 Grapes (Nashik)' },
          { id: 'Onion', label: '🧅 Onion (Lasalgaon)' },
          { id: 'Tomato', label: '🍅 Tomato (Nashik/Pune)' },
          { id: 'Rice', label: '🌾 Indrayani Rice (Pune)' },
          { id: 'Wheat', label: '🌾 Sharbati Wheat' },
          { id: 'Pomegranate', label: '🍎 Pomegranate (Solapur)' },
          { id: 'Soybean', label: '🫘 Soybean (Latur)' },
          { id: 'Garlic', label: '🧄 Garlic' },
          { id: 'Chilli', label: '🌶️ Chilli (G4)' },
        ].map(cat => (
          <button
            key={cat.id}
            onClick={() => setSelectedType(cat.id)}
            className={`px-3.5 py-1.5 rounded-xl border transition whitespace-nowrap cursor-pointer ${
              selectedType === cat.id
                ? 'bg-[#036c42] border-[#036c42] text-white shadow-xs'
                : 'bg-white border-[#e2e8f0] text-[#475569] hover:bg-gray-50'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-[#64748b] font-medium">
        <span>Showing {filteredCrops.length} farm-direct listings</span>
        <div className="flex items-center gap-2">
          <span>Sort by:</span>
          <span className="font-bold text-[#051d30]">Best Match & Freshness</span>
        </div>
      </div>

      {/* Crop Listing Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredCrops.map((crop) => {
          const isAboveMarket = crop.pricePerKg > crop.marketBenchmarkPrice;

          return (
            <div
              key={crop.id}
              className="surface-card card-hover rounded-2xl overflow-hidden flex flex-col justify-between group"
            >
              <div>
                {/* Image & Badges */}
                <div className="relative h-48 w-full overflow-hidden bg-gray-100">
                  <img
                    src={crop.images[0]}
                    alt={crop.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-white/95 text-[#036c42] shadow-sm backdrop-blur-xs">
                      {crop.grade}
                    </span>
                    {crop.organic && (
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#036c42] text-white shadow-sm flex items-center gap-1">
                        <Leaf className="w-3 h-3" />
                        Organic
                      </span>
                    )}
                  </div>
                  <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-black/60 text-white text-[11px] font-medium">
                    {crop.quantity} {crop.unit} available
                  </div>
                </div>

                {/* Card Content */}
                <div className="p-4 space-y-3">
                  <div>
                    <h3 className="text-base font-bold text-[#051d30] line-clamp-1 group-hover:text-[#036c42] transition">
                      {crop.title}
                    </h3>
                    <div className="flex items-center justify-between text-xs text-[#64748b] mt-1.5">
                      <div className="flex items-center gap-1.5">
                        <div className="w-5 h-5 rounded-full overflow-hidden border border-emerald-300 bg-emerald-50 flex items-center justify-center shrink-0">
                          {userAvatar && crop.farmerName === farmerName ? (
                            <img src={userAvatar} alt={crop.farmerName} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          ) : (
                            <div className="w-full h-full bg-[#036c42] text-white font-bold text-[10px] flex items-center justify-center">
                              {crop.farmerName.charAt(0)}
                            </div>
                          )}
                        </div>
                        <span className="font-medium text-gray-700">By {crop.farmerName}</span>
                      </div>
                      <span className="flex items-center gap-1 font-semibold text-[#b45309]">
                        <Star className="w-3.5 h-3.5 fill-[#f59e0b] text-[#f59e0b]" />
                        {crop.farmerRating}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#64748b] flex items-center gap-1 truncate">
                      <MapPin className="w-3.5 h-3.5 text-[#036c42] shrink-0" />
                      {crop.location}
                    </span>
                    <span className="text-[11px] text-gray-500 font-medium whitespace-nowrap">
                      Harvest: {crop.harvestDate}
                    </span>
                  </div>

                  {/* Price Row */}
                  <div className="bg-[#f8fafc] p-2.5 rounded-xl border border-gray-100 flex items-center justify-between">
                    <div>
                      <span className="text-xs text-[#64748b]">Asking Price</span>
                      <div className="text-lg font-extrabold text-[#051d30] leading-none mt-0.5">
                        ₹{crop.pricePerKg} <span className="text-xs font-normal text-[#64748b]">/ kg</span>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] font-bold text-gray-400 uppercase">Mandi Avg</span>
                      <div className="text-xs font-bold text-[#64748b]">
                        ₹{crop.marketBenchmarkPrice}/kg
                      </div>
                      <span className={`text-[10px] font-bold ${isAboveMarket ? 'text-[#944a00]' : 'text-[#036c42]'}`}>
                        {isAboveMarket ? '↑ +₹' + (crop.pricePerKg - crop.marketBenchmarkPrice) : '↓ -₹' + (crop.marketBenchmarkPrice - crop.pricePerKg)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Buttons */}
              <div className="p-4 pt-0 grid grid-cols-2 gap-2">
                <button
                  onClick={() => setSelectedCropModal(crop)}
                  className="py-2.5 px-3 rounded-xl border border-[#cbd5e1] hover:bg-gray-50 text-xs font-bold text-[#334155] transition text-center cursor-pointer"
                >
                  View Details
                </button>
                <button
                  onClick={() => onOpenSendOffer(crop)}
                  className="py-2.5 px-3 rounded-xl bg-[#bd9145] hover:bg-[#a77e39] text-white text-xs font-bold shadow-xs hover:shadow transition flex items-center justify-center gap-1 cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  Send Offer
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {filteredCrops.length === 0 && (
        <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center space-y-3">
          <div className="w-16 h-16 rounded-full bg-gray-100 mx-auto flex items-center justify-center text-2xl">
            🌾
          </div>
          <h3 className="text-base font-bold text-[#051d30]">No crops matched your filters</h3>
          <p className="text-xs text-[#64748b] max-w-sm mx-auto">
            Try adjusting your search terms, radius, or price filter to find available agricultural produce.
          </p>
          <button
            onClick={() => { setSelectedType('All'); setSelectedGrade('All'); setOrganicOnly(false); setPriceMax(160); setSearchQuery(''); }}
            className="px-4 py-2 rounded-xl bg-[#036c42] text-white text-xs font-bold cursor-pointer"
          >
            Clear All Filters
          </button>
        </div>
      )}

      {/* Crop Detail Modal */}
      {selectedCropModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-bold text-[#051d30]">{selectedCropModal.title}</h3>
                <p className="text-xs text-[#64748b]">Variety: {selectedCropModal.variety}</p>
              </div>
              <button
                onClick={() => setSelectedCropModal(null)}
                className="p-1 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-700 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 h-44 rounded-xl overflow-hidden">
              {selectedCropModal.images.map((img, i) => (
                <img
                  key={i}
                  src={img}
                  alt={selectedCropModal.title}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-gray-50 p-3 rounded-xl">
                <span className="text-gray-500">Available Quantity:</span>
                <p className="font-bold text-[#051d30] text-sm">{selectedCropModal.quantity} {selectedCropModal.unit}</p>
              </div>
              <div className="bg-gray-50 p-3 rounded-xl">
                <span className="text-gray-500">Asking Rate:</span>
                <p className="font-bold text-[#036c42] text-sm">₹{selectedCropModal.pricePerKg}/kg</p>
              </div>
              <div className="bg-gray-50 p-3 rounded-xl">
                <span className="text-gray-500">Quality Classification:</span>
                <p className="font-bold text-[#006397]">{selectedCropModal.grade}</p>
              </div>
              <div className="bg-gray-50 p-3 rounded-xl">
                <span className="text-gray-500">Farm Location:</span>
                <p className="font-bold text-[#051d30]">{selectedCropModal.location}</p>
              </div>
            </div>

            <div className="space-y-1 text-xs">
              <span className="font-bold text-gray-700">Farmer's Description:</span>
              <p className="text-gray-600 bg-[#f8fafc] p-3 rounded-xl border border-gray-100">
                {selectedCropModal.description}
              </p>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setSelectedCropModal(null)}
                className="px-4 py-2.5 rounded-xl border border-gray-300 text-xs font-semibold text-gray-700 cursor-pointer"
              >
                Close
              </button>
              <button
                onClick={() => {
                  const c = selectedCropModal;
                  setSelectedCropModal(null);
                  onOpenSendOffer(c);
                }}
                className="px-5 py-2.5 rounded-xl bg-[#036c42] text-white text-xs font-bold shadow-md hover:bg-[#025835] cursor-pointer flex items-center gap-1.5"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                Make Formal Purchase Offer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
