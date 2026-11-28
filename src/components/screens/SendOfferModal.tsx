import React, { useState } from 'react';
import {
  X,
  CheckCircle2,
  Calendar,
  Truck,
  ShieldAlert,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Info,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { CropListing, Offer, QualityGrade } from '../../types';

interface SendOfferModalProps {
  crop: CropListing | null;
  onClose: () => void;
  onSubmitOffer: (offer: Offer) => void;
}

export const SendOfferModal: React.FC<SendOfferModalProps> = ({
  crop,
  onClose,
  onSubmitOffer,
}) => {
  if (!crop) return null;

  const [step, setStep] = useState<number>(1);
  const [quantity, setQuantity] = useState<number>(Math.min(200, crop.quantity));
  const [grade, setGrade] = useState<QualityGrade>(crop.grade);
  const [offerPrice, setOfferPrice] = useState<number>(crop.pricePerKg);
  const [deliveryPref, setDeliveryPref] = useState<'Pickup from farm' | 'Delivery by farmer' | 'Third-party logistics'>('Pickup from farm');
  const [deliveryDate, setDeliveryDate] = useState<string>('2026-08-31');
  const [storageReqs, setStorageReqs] = useState<string[]>(['Covered storage']);
  const [inspection, setInspection] = useState<'Sample inspection before payment' | 'Full inspection on delivery' | 'No inspection needed'>('Sample inspection before payment');
  const [specialNotes, setSpecialNotes] = useState<string>('Need firm ripe produce packed in 20kg crates.');
  const [isSuccess, setIsSuccess] = useState(false);

  const totalAmount = quantity * offerPrice;

  const toggleStorageReq = (req: string) => {
    if (storageReqs.includes(req)) {
      setStorageReqs(storageReqs.filter((r) => r !== req));
    } else {
      setStorageReqs([...storageReqs, req]);
    }
  };

  const handleSubmit = () => {
    const validDate = new Date();
    validDate.setDate(validDate.getDate() + 5);

    const newOffer: Offer = {
      id: `off-${Date.now()}`,
      listingId: crop.id,
      cropTitle: crop.title,
      farmerName: crop.farmerName,
      farmerId: 'farmer-rajesh',
      buyerName: 'Fresh Foods Pvt Ltd',
      buyerId: 'buyer-1',
      quantity,
      unit: crop.unit,
      grade,
      offerPricePerKg: offerPrice,
      totalPrice: totalAmount,
      deliveryPreference: deliveryPref,
      deliveryDate,
      storageRequirements: storageReqs,
      inspectionType: inspection,
      notes: specialNotes,
      status: 'pending',
      validUntil: validDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      createdAt: new Date().toISOString(),
    };

    onSubmitOffer(newOffer);
    setIsSuccess(true);
    confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });

    setTimeout(() => {
      onClose();
    }, 1600);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 my-8">
        {/* Modal Top Bar */}
        <div className="flex items-center justify-between pb-3 border-b border-gray-100">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#944a00]">
              Step {step} of 4 • Purchase Order Contract
            </span>
            <h2 className="text-lg font-bold text-[#051d30]">
              Send Formal Offer to {crop.farmerName}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-700 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-[#edf4ff] h-1.5 rounded-full overflow-hidden">
          <div
            className="bg-[#036c42] h-full rounded-full transition-all duration-300"
            style={{ width: `${(step / 4) * 100}%` }}
          ></div>
        </div>

        {/* Crop Summary Box matching spec */}
        <div className="bg-[#fff7ed] border-l-4 border-l-[#fc8f34] border border-[#ffedd5] rounded-xl p-3.5 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-[#051d30]">{crop.title}</h3>
            <p className="text-xs text-[#64748b]">
              Farmer: <span className="font-semibold text-gray-800">{crop.farmerName}</span> • 📍 {crop.location}
            </p>
          </div>
          <div className="text-right">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Available</span>
            <div className="text-xs font-bold text-[#006397]">{crop.quantity} {crop.unit}</div>
          </div>
        </div>

        {isSuccess ? (
          <div className="bg-[#eaf4ee] border border-[#036c42] rounded-xl p-6 text-center space-y-2 text-[#036c42] animate-in fade-in">
            <CheckCircle2 className="w-12 h-12 mx-auto text-[#036c42]" />
            <h3 className="text-base font-bold">Offer Dispatched Successfully!</h3>
            <p className="text-xs text-[#2d8659]">
              {crop.farmerName} has received notification on MCP Hub and SMS gateway.
            </p>
          </div>
        ) : (
          <div>
            {/* Step 1: Quantity & Quality */}
            {step === 1 && (
              <div className="space-y-4 animate-in fade-in">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#334155] mb-1.5">
                    How much quantity do you require? ({crop.unit})
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min={10}
                      max={crop.quantity}
                      value={quantity}
                      onChange={(e) => setQuantity(Number(e.target.value))}
                      className="w-full px-4 py-2.5 rounded-xl border border-[#cbd5e1] text-base font-bold text-[#051d30] focus:border-[#036c42] outline-none"
                    />
                    <span className="absolute right-3.5 top-2.5 text-xs font-bold text-gray-400">
                      Max: {crop.quantity} {crop.unit}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#334155] mb-2">
                    Confirm Quality Grade Requirement
                  </label>
                  <div className="space-y-2">
                    {(['Grade A', 'Grade B', 'Grade C'] as QualityGrade[]).map((g) => (
                      <label
                        key={g}
                        className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition ${
                          grade === g ? 'bg-[#eaf4ee] border-[#036c42] ring-2 ring-[#036c42]/20' : 'bg-white border-gray-200'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <input
                            type="radio"
                            name="grade"
                            checked={grade === g}
                            onChange={() => setGrade(g)}
                            className="accent-[#036c42]"
                          />
                          <span className="text-xs font-bold text-[#051d30]">
                            {g === 'Grade A' ? 'Grade A - Premium' : g === 'Grade B' ? 'Grade B - Standard' : 'Grade C - Economy'}
                          </span>
                        </div>
                        <span className="text-xs font-bold text-[#036c42]">
                          ₹{g === 'Grade A' ? crop.pricePerKg : g === 'Grade B' ? crop.pricePerKg - 3 : crop.pricePerKg - 6}/kg
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Price Offer */}
            {step === 2 && (
              <div className="space-y-4 animate-in fade-in">
                <div className="bg-[#edf4ff] border border-[#cce5ff] rounded-xl p-3.5 flex items-center justify-between">
                  <div>
                    <span className="text-[11px] font-bold text-[#006397] uppercase">APMC Mandi Rate Benchmark</span>
                    <div className="text-sm font-bold text-[#006397]">₹{crop.marketBenchmarkPrice}/kg</div>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] font-bold text-gray-500">Farmer Listed Price</span>
                    <div className="text-sm font-bold text-[#051d30]">₹{crop.pricePerKg}/kg</div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#334155] mb-1.5">
                    Your Proposed Price Per Kg (₹)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-2.5 text-gray-500 font-bold">₹</span>
                    <input
                      type="number"
                      value={offerPrice}
                      onChange={(e) => setOfferPrice(Number(e.target.value))}
                      className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-[#cbd5e1] text-lg font-extrabold text-[#051d30] focus:border-[#036c42] outline-none"
                    />
                  </div>
                </div>

                {/* Price slider */}
                <div>
                  <div className="flex justify-between text-xs text-gray-500 mb-1">
                    <span>Negotiation Range: ₹{Math.max(10, crop.pricePerKg - 10)}</span>
                    <span>₹{crop.pricePerKg + 10}</span>
                  </div>
                  <input
                    type="range"
                    min={Math.max(10, crop.pricePerKg - 10)}
                    max={crop.pricePerKg + 10}
                    value={offerPrice}
                    onChange={(e) => setOfferPrice(Number(e.target.value))}
                    className="w-full accent-[#036c42]"
                  />
                </div>

                {/* Calculated Total */}
                <div className="bg-[#eaf4ee] border border-[#c6e9d4] rounded-xl p-4 flex items-center justify-between">
                  <span className="text-xs font-bold text-[#036c42] uppercase">Calculated Total Payout:</span>
                  <div className="text-xl font-extrabold text-[#036c42]">
                    ₹{totalAmount.toLocaleString('en-IN')} <span className="text-xs font-medium">({quantity} {crop.unit})</span>
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Delivery Terms */}
            {step === 3 && (
              <div className="space-y-4 animate-in fade-in">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#334155] mb-2">
                    Delivery Preference
                  </label>
                  <div className="space-y-2">
                    {(['Pickup from farm', 'Delivery by farmer', 'Third-party logistics'] as const).map((pref) => (
                      <label
                        key={pref}
                        className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition ${
                          deliveryPref === pref ? 'bg-[#eaf4ee] border-[#036c42] ring-2 ring-[#036c42]/20' : 'bg-white border-gray-200'
                        }`}
                      >
                        <input
                          type="radio"
                          name="delivery"
                          checked={deliveryPref === pref}
                          onChange={() => setDeliveryPref(pref)}
                          className="accent-[#036c42]"
                        />
                        <div className="text-xs font-bold text-[#051d30] flex items-center gap-1.5">
                          <Truck className="w-3.5 h-3.5 text-[#036c42]" />
                          {pref}
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#334155] mb-1.5 flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-gray-500" />
                    Preferred Delivery / Pickup Date
                  </label>
                  <input
                    type="date"
                    value={deliveryDate}
                    onChange={(e) => setDeliveryDate(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-[#cbd5e1] text-sm text-[#051d30] focus:border-[#036c42] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#334155] mb-2">
                    Storage & Transport Requirements
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {['Refrigerated', 'Covered storage', 'Standard crates'].map((req) => (
                      <label
                        key={req}
                        className={`p-2.5 rounded-lg border text-xs font-semibold flex items-center gap-2 cursor-pointer transition ${
                          storageReqs.includes(req) ? 'bg-[#edf4ff] border-[#006397] text-[#006397]' : 'bg-white border-gray-200 text-gray-600'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={storageReqs.includes(req)}
                          onChange={() => toggleStorageReq(req)}
                          className="accent-[#006397]"
                        />
                        <span>{req}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Step 4: Inspection & Review */}
            {step === 4 && (
              <div className="space-y-4 animate-in fade-in">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#334155] mb-2">
                    Quality Inspection Clause
                  </label>
                  <div className="space-y-2">
                    {([
                      'Sample inspection before payment',
                      'Full inspection on delivery',
                      'No inspection needed',
                    ] as const).map((insp) => (
                      <label
                        key={insp}
                        className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition ${
                          inspection === insp ? 'bg-[#eaf4ee] border-[#036c42] ring-2 ring-[#036c42]/20' : 'bg-white border-gray-200'
                        }`}
                      >
                        <input
                          type="radio"
                          name="insp"
                          checked={inspection === insp}
                          onChange={() => setInspection(insp)}
                          className="accent-[#036c42]"
                        />
                        <span className="text-xs font-bold text-[#051d30]">{insp}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#334155] mb-1.5">
                    Special Buyer Instructions / Notes
                  </label>
                  <textarea
                    rows={2}
                    value={specialNotes}
                    onChange={(e) => setSpecialNotes(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#cbd5e1] text-xs text-[#051d30] focus:border-[#036c42] outline-none resize-none"
                    placeholder="Enter any crate return details, loading helpers, gate pass info..."
                  />
                </div>

                {/* Offer Summary Contract Box */}
                <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 space-y-2 text-xs">
                  <div className="font-bold text-[#051d30] border-b border-gray-200 pb-1.5 flex items-center justify-between">
                    <span>Offer Contract Summary</span>
                    <span className="text-[#036c42]">Valid 5 Days</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-gray-600">
                    <div>Quantity: <strong className="text-gray-900">{quantity} {crop.unit}</strong></div>
                    <div>Grade: <strong className="text-gray-900">{grade}</strong></div>
                    <div>Price: <strong className="text-[#036c42]">₹{offerPrice}/kg</strong></div>
                    <div>Total: <strong className="text-[#036c42]">₹{totalAmount.toLocaleString('en-IN')}</strong></div>
                    <div>Logistics: <strong className="text-gray-900">{deliveryPref}</strong></div>
                    <div>Target Date: <strong className="text-gray-900">{deliveryDate}</strong></div>
                  </div>
                </div>
              </div>
            )}

            {/* Bottom Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-gray-100">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={() => setStep(step - 1)}
                  className="px-4 py-2.5 rounded-xl border border-gray-300 text-xs font-bold text-gray-700 hover:bg-gray-50 flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl border border-gray-300 text-xs font-bold text-gray-700 hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>
              )}

              {step < 4 ? (
                <button
                  type="button"
                  onClick={() => setStep(step + 1)}
                  className="px-6 py-2.5 rounded-xl bg-[#036c42] hover:bg-[#025835] text-white text-xs font-bold flex items-center gap-1.5 shadow-md cursor-pointer"
                >
                  Continue
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="px-6 py-2.5 rounded-xl bg-[#fc8f34] hover:bg-[#e67e22] text-white text-xs font-bold flex items-center gap-1.5 shadow-md cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Submit Binding Offer
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
