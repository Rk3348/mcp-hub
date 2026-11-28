import React, { useState } from 'react';
import {
  ArrowLeft,
  Search,
  Filter,
  Star,
  CheckCircle,
  MapPin,
  Briefcase,
  X,
  MessageSquare,
  Send,
  Building,
} from 'lucide-react';
import { BuyerProfile, ScreenId } from '../../types';
import { BUYER_PROFILES } from '../../data/mockData';
import { Language } from '../../utils/translations';

interface FindBuyersProps {
  setCurrentScreen: (screen: ScreenId) => void;
  language: Language;
  onSelectBuyerForOffer?: (buyer: BuyerProfile) => void;
  onOpenChatWithBuyer?: (buyer: BuyerProfile) => void;
}

export const FindBuyers: React.FC<FindBuyersProps> = ({
  setCurrentScreen,
  onSelectBuyerForOffer,
  onOpenChatWithBuyer,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCropFilter, setSelectedCropFilter] = useState<string | null>('Tomato');
  const [selectedRadiusFilter, setSelectedRadiusFilter] = useState<number | null>(50);
  const [selectedBuyerDetail, setSelectedBuyerDetail] = useState<BuyerProfile | null>(null);

  const buyers = BUYER_PROFILES.filter((b) => {
    const matchesSearch = b.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCrop = !selectedCropFilter || b.seekingCrops.includes(selectedCropFilter);
    const matchesRadius = !selectedRadiusFilter || b.distanceKm <= selectedRadiusFilter;
    return matchesSearch && matchesCrop && matchesRadius;
  });

  return (
    <div className="max-w-4xl mx-auto pb-16 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setCurrentScreen('dashboard')}
            className="w-10 h-10 rounded-full bg-white border border-[#e2e8f0] flex items-center justify-center text-[#051d30] hover:bg-gray-50 transition shadow-xs cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-xl lg:text-2xl font-bold text-[#051d30]">
              Find Verified Buyers
            </h1>
            <p className="text-xs text-[#64748b]">
              Connect directly with institutional aggregators, food processors & retail chains
            </p>
          </div>
        </div>

        <div className="text-xs font-bold text-[#036c42] bg-[#eaf4ee] px-3 py-1.5 rounded-lg border border-[#c6e9d4]">
          {buyers.length} Verified Buyers Active
        </div>
      </div>

      {/* Search and filter controls */}
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search buyers by name, company, or commodity..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#cbd5e1] bg-white text-sm text-[#051d30] focus:border-[#036c42] outline-none shadow-xs"
            />
          </div>
          <button className="px-4 py-2.5 rounded-xl border border-[#cbd5e1] bg-white hover:bg-gray-50 text-xs font-bold text-[#334155] flex items-center gap-2 shadow-xs">
            <Filter className="w-4 h-4 text-[#036c42]" />
            <span>Filters</span>
          </button>
        </div>

        {/* Active Filters Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <span className="text-xs text-[#64748b] font-medium whitespace-nowrap">Active filters:</span>
          {selectedCropFilter && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#edf4ff] text-[#006397] border border-[#cce5ff]">
              Crop: {selectedCropFilter}
              <button onClick={() => setSelectedCropFilter(null)} className="hover:text-red-600">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}
          {selectedRadiusFilter && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#edf4ff] text-[#006397] border border-[#cce5ff]">
              Distance: ≤{selectedRadiusFilter}km
              <button onClick={() => setSelectedRadiusFilter(null)} className="hover:text-red-600">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}
          {(!selectedCropFilter || !selectedRadiusFilter) && (
            <button
              onClick={() => { setSelectedCropFilter('Tomato'); setSelectedRadiusFilter(50); }}
              className="text-xs font-semibold text-[#036c42] hover:underline"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Buyer Cards List */}
      <div className="space-y-4">
        {buyers.map((buyer) => (
          <div
            key={buyer.id}
            className="bg-white border border-[#e2e8f0] rounded-2xl p-5 shadow-[0_2px_4px_rgba(52,73,94,0.06)] hover:shadow-md transition space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              {/* Left Info with Avatar */}
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-2xl overflow-hidden bg-gray-100 shrink-0 border border-gray-200">
                  <img
                    src={buyer.avatar}
                    alt={buyer.companyName}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-[#051d30]">
                      {buyer.companyName}
                    </h3>
                    {buyer.verified && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#006397] bg-[#edf4ff] px-2 py-0.5 rounded-full border border-[#cce5ff]">
                        <CheckCircle className="w-3 h-3 text-[#006397]" />
                        Verified
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-[#64748b] flex items-center gap-1.5 mt-0.5">
                    <Briefcase className="w-3.5 h-3.5 text-gray-400" />
                    {buyer.category} • {buyer.experienceYears} yrs experience
                  </p>

                  <div className="flex items-center gap-4 mt-2 text-xs">
                    <span className="text-[#64748b] flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#036c42]" />
                      {buyer.distanceKm} km away ({buyer.location})
                    </span>
                    <span className="flex items-center gap-1 font-bold text-[#b45309]">
                      <Star className="w-3.5 h-3.5 fill-[#f59e0b] text-[#f59e0b]" />
                      {buyer.rating} ({buyer.reviewsCount} reviews)
                    </span>
                  </div>
                </div>
              </div>

              {/* Seeking Crops tags */}
              <div className="sm:text-right">
                <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block mb-1">
                  Actively Seeking:
                </span>
                <div className="flex flex-wrap sm:justify-end gap-1.5">
                  {buyer.seekingCrops.map((crop, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-[#eaf4ee] text-[#036c42] border border-[#c6e9d4]"
                    >
                      {crop}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <p className="text-xs text-[#475569] leading-relaxed bg-[#f8fafc] p-3 rounded-xl border border-gray-100">
              {buyer.description}
            </p>

            {/* Button Row */}
            <div className="flex items-center justify-end gap-3 pt-1 border-t border-gray-100">
              <button
                onClick={() => setSelectedBuyerDetail(buyer)}
                className="px-4 py-2 rounded-xl border border-[#944a00] text-xs font-bold text-[#944a00] hover:bg-[#fff7ed] transition cursor-pointer"
              >
                View Profile
              </button>

              <button
                onClick={() => {
                  if (onOpenChatWithBuyer) onOpenChatWithBuyer(buyer);
                  else setCurrentScreen('messages');
                }}
                className="px-4 py-2 rounded-xl border border-[#cbd5e1] text-xs font-bold text-[#334155] hover:bg-gray-50 flex items-center gap-1.5 transition cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5 text-[#006397]" />
                Chat
              </button>

              <button
                onClick={() => {
                  if (onSelectBuyerForOffer) onSelectBuyerForOffer(buyer);
                  else setCurrentScreen('messages');
                }}
                className="px-5 py-2 rounded-xl bg-[#036c42] hover:bg-[#025835] text-white text-xs font-bold shadow-xs hover:shadow transition flex items-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                Send Offer
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Buyer Detail Modal if selected */}
      {selectedBuyerDetail && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={selectedBuyerDetail.avatar}
                  alt={selectedBuyerDetail.companyName}
                  className="w-12 h-12 rounded-xl object-cover"
                  referrerPolicy="no-referrer"
                />
                <div>
                  <h3 className="text-base font-bold text-[#051d30]">{selectedBuyerDetail.companyName}</h3>
                  <p className="text-xs text-[#64748b]">{selectedBuyerDetail.category}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedBuyerDetail(null)}
                className="p-1.5 rounded-full hover:bg-gray-100 text-gray-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-[#f8fafc] p-3.5 rounded-xl space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-500">Mandi License ID:</span>
                <span className="font-semibold text-gray-800">MH-APMC-2018-9442</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Contact Desk:</span>
                <span className="font-semibold text-gray-800">{selectedBuyerDetail.phone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Payment Settlement:</span>
                <span className="font-bold text-[#036c42]">T+1 Instant Bank Transfer</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Procurement Radius:</span>
                <span className="font-semibold text-gray-800">Maharashtra Statewide (150km)</span>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setSelectedBuyerDetail(null)}
                className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-700 cursor-pointer"
              >
                Close
              </button>
              <button
                onClick={() => {
                  const b = selectedBuyerDetail;
                  setSelectedBuyerDetail(null);
                  if (onOpenChatWithBuyer) onOpenChatWithBuyer(b);
                  else setCurrentScreen('messages');
                }}
                className="px-4 py-2 rounded-xl bg-[#036c42] text-white text-xs font-bold cursor-pointer"
              >
                Start Direct Negotiation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
