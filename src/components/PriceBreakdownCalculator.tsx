import React, { useState } from 'react';
import { ArrowRight, Calculator, CheckCircle2, ShieldAlert, Sparkles, TrendingUp } from 'lucide-react';
import { Language } from '../utils/translations';

interface PriceBreakdownCalculatorProps {
  language: Language;
}

export const PriceBreakdownCalculator: React.FC<PriceBreakdownCalculatorProps> = ({ language: _language }) => {
  const [crop, setCrop] = useState<'Tomato' | 'Onion' | 'Wheat' | 'Chilli'>('Tomato');
  const [quantityKg, setQuantityKg] = useState<number>(1000);
  const [expectedPrice, setExpectedPrice] = useState<number>(34);

  const cropBaseRates = {
    Tomato: { mandi: 24, direct: 34, middlemanCommission: 8, transportLoss: 3, storageCost: 2 },
    Onion: { mandi: 20, direct: 28, middlemanCommission: 6, transportLoss: 2, storageCost: 3 },
    Wheat: { mandi: 28, direct: 38, middlemanCommission: 5, transportLoss: 1, storageCost: 2 },
    Chilli: { mandi: 35, direct: 48, middlemanCommission: 9, transportLoss: 4, storageCost: 3 },
  };

  const rates = cropBaseRates[crop];

  // Middleman route calculation
  const middlemanGross = quantityKg * rates.mandi;
  const mandiCommission = middlemanGross * 0.08; // 8% commission
  const localTraderCut = middlemanGross * 0.05; // 5% ad-hoc deduction
  const transportAndHandling = quantityKg * 1.5;
  const middlemanNet = middlemanGross - mandiCommission - localTraderCut - transportAndHandling;

  // Direct to Buyer (AgriConnect / FPO / Cooperative) route calculation
  const directGross = quantityKg * expectedPrice;
  const apmcWelfareFee = directGross * 0.01; // 1% transparent APMC fee
  const directLogistics = quantityKg * 0.5; // Optimized cooperative logistics
  const directNet = directGross - apmcWelfareFee - directLogistics;

  const savings = directNet - middlemanNet;
  const percentHigher = Math.round((savings / middlemanNet) * 100);

  return (
    <div className="bg-gradient-to-br from-white via-emerald-50/30 to-emerald-50/60 border border-[#036c42]/20 rounded-3xl p-6 sm:p-8 shadow-md space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-200 pb-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 bg-[#036c42]/10 px-3 py-1 rounded-full text-xs font-bold text-[#036c42]">
            <Calculator className="w-4 h-4" />
            <span>Transparent Price Realization Calculator</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-[#051d30]">
            Middleman Route vs. Direct-to-Buyer (AgriConnect) Net Earnings
          </h2>
          <p className="text-xs text-gray-600 font-medium max-w-2xl">
            See the exact financial breakdown of why selling through government-backed direct market linkage eliminates hidden cuts, weighing shortages, and commission delays.
          </p>
        </div>

        <div className="flex items-center gap-3 bg-white p-3 rounded-2xl border border-gray-200 shadow-xs">
          <div>
            <label className="block text-[10px] font-bold uppercase text-gray-500">Select Crop</label>
            <select
              value={crop}
              onChange={(e) => {
                const val = e.target.value as any;
                setCrop(val);
                setExpectedPrice(cropBaseRates[val].direct);
              }}
              className="font-bold text-sm text-[#051d30] bg-transparent outline-none cursor-pointer"
            >
              <option value="Tomato">Tomatoes (Hybrid F1)</option>
              <option value="Onion">Nashik Red Onions</option>
              <option value="Wheat">Sharbati Wheat</option>
              <option value="Chilli">G4 Green Chilli</option>
            </select>
          </div>
          <div className="border-l border-gray-200 pl-3">
            <label className="block text-[10px] font-bold uppercase text-gray-500">Quantity (Kg)</label>
            <input
              type="number"
              value={quantityKg}
              onChange={(e) => setQuantityKg(Number(e.target.value) || 100)}
              className="w-24 font-bold text-sm text-[#051d30] bg-transparent outline-none"
              min="100"
              max="50000"
            />
          </div>
        </div>
      </div>

      {/* Comparison Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Route A: Traditional Middleman / Local Trader */}
        <div className="bg-white border-2 border-red-100 rounded-2xl p-6 shadow-xs space-y-4 relative overflow-hidden">
          <div className="absolute top-0 right-0 bg-red-100 text-red-800 text-[10px] font-bold px-3 py-1 rounded-bl-xl uppercase tracking-wider">
            APMC Traditional Middleman Route
          </div>

          <div className="space-y-1 pt-2">
            <span className="text-xs font-bold text-gray-500">Estimated Gross Value</span>
            <div className="text-2xl font-black text-gray-700">₹{middlemanGross.toLocaleString()}</div>
            <p className="text-[11px] text-red-600 font-medium">Based on local mandi price @ ₹{rates.mandi}/kg</p>
          </div>

          <div className="space-y-2 border-t border-gray-100 pt-3 text-xs text-gray-600">
            <div className="flex justify-between">
              <span>APMC Commission Cut (8%):</span>
              <span className="font-semibold text-red-600">- ₹{Math.round(mandiCommission).toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span>Ad-hoc Weighing & Sorting Deduction (5%):</span>
              <span className="font-semibold text-red-600">- ₹{Math.round(localTraderCut).toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span>Local Hamal & Transport Charges:</span>
              <span className="font-semibold text-red-600">- ₹{Math.round(transportAndHandling).toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span>Payment Delay Risk:</span>
              <span className="font-semibold text-amber-600">15 - 45 Days Credit</span>
            </div>
          </div>

          <div className="border-t border-red-100 pt-3 flex justify-between items-center bg-red-50/50 p-3 rounded-xl">
            <span className="text-xs font-bold text-gray-800">Net Cash in Farmer's Pocket:</span>
            <span className="text-xl font-black text-red-700">₹{Math.round(middlemanNet).toLocaleString()}</span>
          </div>
        </div>

        {/* Route B: AgriConnect Direct / Cooperative Pool */}
        <div className="bg-white border-2 border-[#036c42] rounded-2xl p-6 shadow-md space-y-4 relative overflow-hidden">
          <div className="absolute top-0 right-0 bg-[#036c42] text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl uppercase tracking-wider flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-300" />
            AgriConnect Direct / FPO Pool Route
          </div>

          <div className="space-y-1 pt-2">
            <span className="text-xs font-bold text-gray-500">Agreed Direct Buyer Value</span>
            <div className="text-2xl font-black text-[#036c42]">₹{Math.round(directGross).toLocaleString()}</div>
            <p className="text-[11px] text-[#036c42] font-semibold">Direct Institutional Price @ ₹{expectedPrice}/kg</p>
          </div>

          <div className="space-y-2 border-t border-gray-100 pt-3 text-xs text-gray-600">
            <div className="flex justify-between">
              <span>Transparent APMC Welfare Cess (1%):</span>
              <span className="font-semibold text-[#036c42]">- ₹{Math.round(apmcWelfareFee).toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span>Optimized FPO Logistics Subsidy:</span>
              <span className="font-semibold text-[#036c42]">- ₹{Math.round(directLogistics).toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span>Hidden Cuts / Commissions:</span>
              <span className="font-semibold text-emerald-700">₹0 (Zero Middleman)</span>
            </div>
            <div className="flex justify-between">
              <span>Escrow Payment Guarantee:</span>
              <span className="font-semibold text-[#036c42]">Within 24 Hours of Delivery</span>
            </div>
          </div>

          <div className="border-t border-emerald-100 pt-3 flex justify-between items-center bg-emerald-50 p-3 rounded-xl">
            <span className="text-xs font-bold text-gray-900">Net Cash in Farmer's Pocket:</span>
            <span className="text-2xl font-black text-[#036c42]">₹{Math.round(directNet).toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Summary Savings Banner */}
      <div className="bg-[#051d30] text-white rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3 text-center sm:text-left">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-gray-300 font-medium">Your Total Direct Sale Advantage</div>
            <div className="text-lg sm:text-xl font-black text-emerald-400">
              +{percentHigher}% Higher Earnings (Extra ₹{Math.round(savings).toLocaleString()} Saved)
            </div>
          </div>
        </div>
        <button
          onClick={() => alert('Proceeding to post direct produce listing or join cooperative pool.')}
          className="bg-[#036c42] hover:bg-[#025835] text-white font-bold px-6 py-3 rounded-xl text-xs transition shadow-md cursor-pointer flex items-center gap-2 shrink-0"
        >
          <span>Claim This Price Now</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
