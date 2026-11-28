import React, { useState } from 'react';
import { Users, ShieldCheck, TrendingUp, Plus, CheckCircle2, Award, ArrowUpRight } from 'lucide-react';
import { Language, TRANSLATIONS } from '../../utils/translations';
import confetti from 'canvas-confetti';

interface CooperativePoolScreenProps {
  language: Language;
}

interface PoolItem {
  id: string;
  cropName: string;
  district: string;
  currentPooledKg: number;
  targetKg: number;
  farmersJoined: number;
  offeredPricePerKg: number;
  mandiBenchmark: number;
  buyerTarget: string;
  status: 'Active Pooling' | 'Target Reached - Ready for Auction' | 'Completed';
  deadline: string;
}

export const CooperativePoolScreen: React.FC<CooperativePoolScreenProps> = ({ language: _language }) => {
  const [pools, setPools] = useState<PoolItem[]>([
    {
      id: 'pool-1',
      cropName: 'Nashik Red Onions (Grade A)',
      district: 'Nashik',
      currentPooledKg: 18500,
      targetKg: 25000,
      farmersJoined: 34,
      offeredPricePerKg: 24.50,
      mandiBenchmark: 21.00,
      buyerTarget: 'Reliance Retail & BigBasket Bulk Procurement',
      status: 'Active Pooling',
      deadline: '2 Days Left',
    },
    {
      id: 'pool-2',
      cropName: 'Pimpri Hybrid Tomatoes',
      district: 'Pune',
      currentPooledKg: 10000,
      targetKg: 10000,
      farmersJoined: 18,
      offeredPricePerKg: 32.00,
      mandiBenchmark: 27.50,
      buyerTarget: 'Mother Dairy Direct Supply',
      status: 'Target Reached - Ready for Auction',
      deadline: 'Closed - Finalizing Contract',
    },
    {
      id: 'pool-3',
      cropName: 'Sharad Seedless Grapes',
      district: 'Sangli',
      currentPooledKg: 8200,
      targetKg: 15000,
      farmersJoined: 12,
      offeredPricePerKg: 78.00,
      mandiBenchmark: 68.00,
      buyerTarget: 'Export House Consortium (Mumbai Port)',
      status: 'Active Pooling',
      deadline: '4 Days Left',
    },
  ]);

  const [showJoinModal, setShowJoinModal] = useState(false);
  const [selectedPool, setSelectedPool] = useState<PoolItem | null>(null);
  const [contributionKg, setContributionKg] = useState('500');
  const [successMsg, setSuccessMsg] = useState('');

  const handleJoinPool = (pool: PoolItem) => {
    setSelectedPool(pool);
    setShowJoinModal(true);
    setSuccessMsg('');
  };

  const submitContribution = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPool) return;
    const kg = Number(contributionKg) || 0;
    if (kg <= 0) return;

    setPools((prev) =>
      prev.map((p) =>
        p.id === selectedPool.id
          ? {
              ...p,
              currentPooledKg: p.currentPooledKg + kg,
              farmersJoined: p.farmersJoined + 1,
              status:
                p.currentPooledKg + kg >= p.targetKg
                  ? 'Target Reached - Ready for Auction'
                  : p.status,
            }
          : p
      )
    );

    confetti({ particleCount: 75, spread: 60, origin: { y: 0.6 } });
    setSuccessMsg(`Successfully pledged ${kg} kg to the cooperative pool! Your collective bargaining power has increased.`);
    setTimeout(() => {
      setShowJoinModal(false);
      setSuccessMsg('');
    }, 2000);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#036c42] to-[#047857] text-white rounded-3xl p-6 sm:p-8 shadow-lg flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 text-center md:text-left">
          <div className="inline-flex items-center gap-2 bg-white/10 px-3 py-1 rounded-full text-xs font-bold text-emerald-100">
            <Users className="w-4 h-4" />
            <span>FPO & Farmer Cooperative Group Selling</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Collective Bargaining Power for Small Farmers
          </h1>
          <p className="text-sm text-emerald-100 max-w-2xl font-medium">
            Pool your produce with fellow farmers in your district to meet bulk institutional buyer demand, bypass local middlemen, and secure 15-20% higher market prices.
          </p>
        </div>
        <div className="bg-white/10 border border-white/20 rounded-2xl p-4 text-center min-w-[200px]">
          <div className="text-xs text-emerald-200 font-semibold uppercase">Total Pooled Volume</div>
          <div className="text-3xl font-black mt-1">36,700 kg</div>
          <div className="text-[11px] text-emerald-300 mt-1">64 Active Farmers Across 3 Pools</div>
        </div>
      </div>

      {/* Active Pools Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#051d30] flex items-center gap-2">
            <span>Active Farmer Cooperative Pools</span>
            <span className="text-xs bg-[#036c42]/10 text-[#036c42] px-2.5 py-0.5 rounded-full font-bold">
              Live Auction Ready
            </span>
          </h2>
          <button
            onClick={() => alert('New cooperative pool creation initiated. APMC supervisor will verify.')}
            className="bg-[#036c42] hover:bg-[#025835] text-white px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Plus className="w-4 h-4" />
            Create New Pool
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {pools.map((pool) => {
            const progress = Math.min(100, Math.round((pool.currentPooledKg / pool.targetKg) * 100));
            const premium = Math.round(((pool.offeredPricePerKg - pool.mandiBenchmark) / pool.mandiBenchmark) * 100);

            return (
              <div
                key={pool.id}
                className="bg-white border border-[#e2e8f0] rounded-2xl p-6 shadow-sm hover:shadow-md transition flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#036c42] bg-[#036c42]/10 px-2 py-0.5 rounded-md">
                        {pool.district} District
                      </span>
                      <h3 className="text-base font-bold text-[#051d30] mt-1.5">{pool.cropName}</h3>
                    </div>
                    <span className="text-xs font-semibold text-gray-500 bg-gray-100 px-2.5 py-1 rounded-lg">
                      {pool.deadline}
                    </span>
                  </div>

                  <div className="text-xs text-gray-600 bg-gray-50 p-2.5 rounded-xl border border-gray-100 flex items-center gap-2">
                    <Award className="w-4 h-4 text-amber-600 shrink-0" />
                    <span className="font-semibold text-[#051d30]">Target Buyer: {pool.buyerTarget}</span>
                  </div>

                  {/* Pricing Comparison */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div className="bg-[#f8fafc] p-2.5 rounded-xl border border-gray-100 text-center">
                      <div className="text-[10px] text-gray-500 uppercase font-bold">Mandi Benchmark</div>
                      <div className="text-sm font-bold text-gray-700">₹{pool.mandiBenchmark.toFixed(2)}/kg</div>
                    </div>
                    <div className="bg-[#eaf4ee] p-2.5 rounded-xl border border-[#036c42]/20 text-center">
                      <div className="text-[10px] text-[#036c42] uppercase font-bold">Pool Offer Price</div>
                      <div className="text-sm font-black text-[#036c42]">
                        ₹{pool.offeredPricePerKg.toFixed(2)}/kg (+{premium}%)
                      </div>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="space-y-1.5 pt-2">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-gray-600">
                        Pooled: {pool.currentPooledKg.toLocaleString()} kg
                      </span>
                      <span className="text-[#036c42]">{progress}%</span>
                    </div>
                    <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                      <div
                        className="bg-[#036c42] h-full rounded-full transition-all duration-500"
                        style={{ width: `${progress}%` }}
                      ></div>
                    </div>
                    <div className="flex justify-between text-[11px] text-gray-500">
                      <span>Target: {pool.targetKg.toLocaleString()} kg</span>
                      <span>{pool.farmersJoined} Farmers Joined</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => handleJoinPool(pool)}
                  disabled={pool.status === 'Completed'}
                  className="w-full bg-[#036c42] hover:bg-[#025835] disabled:bg-gray-300 text-white font-bold py-2.5 px-4 rounded-xl text-xs transition flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Plus className="w-4 h-4" />
                  {pool.status === 'Target Reached - Ready for Auction' ? 'Join Overflow Pool' : 'Pledge Produce to Pool'}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Benefits Section */}
      <div className="bg-white border border-[#e2e8f0] rounded-2xl p-6 sm:p-8 shadow-sm space-y-4">
        <h3 className="text-lg font-bold text-[#051d30] flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-[#036c42]" />
          Why Smallholder Farmers Choose Cooperative Group Selling
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-2">
          <div className="space-y-2 p-4 rounded-xl bg-[#f8fafc] border border-gray-100">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-[#036c42] flex items-center justify-center font-bold">
              📈
            </div>
            <h4 className="text-sm font-bold text-[#051d30]">Higher Bargaining Power</h4>
            <p className="text-xs text-gray-600 leading-relaxed">
              Instead of selling 500kg individually to local traders at distress prices, pool 20+ tonnes to negotiate directly with corporate retailers.
            </p>
          </div>
          <div className="space-y-2 p-4 rounded-xl bg-[#f8fafc] border border-gray-100">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-[#036c42] flex items-center justify-center font-bold">
              🚚
            </div>
            <h4 className="text-sm font-bold text-[#051d30]">Shared Logistics Savings</h4>
            <p className="text-xs text-gray-600 leading-relaxed">
              Trucking costs are optimized by picking up full-truckload (FTL) quantities directly from village collection hubs.
            </p>
          </div>
          <div className="space-y-2 p-4 rounded-xl bg-[#f8fafc] border border-gray-100">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-[#036c42] flex items-center justify-center font-bold">
              🔒
            </div>
            <h4 className="text-sm font-bold text-[#051d30]">Guaranteed Escrow Payment</h4>
            <p className="text-xs text-gray-600 leading-relaxed">
              Institutional buyer funds are locked in APMC escrow before dispatch, eliminating default risks.
            </p>
          </div>
        </div>
      </div>

      {/* Join Modal */}
      {showJoinModal && selectedPool && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-6 shadow-2xl animate-in zoom-in-95">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold text-[#036c42] bg-[#036c42]/10 px-2.5 py-0.5 rounded-full">
                  Cooperative Pledge
                </span>
                <h3 className="text-lg font-bold text-[#051d30] mt-1">{selectedPool.cropName}</h3>
              </div>
              <button
                onClick={() => setShowJoinModal(false)}
                className="text-gray-400 hover:text-gray-600 text-lg font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {successMsg ? (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-2xl text-xs font-semibold text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-[#036c42] mx-auto" />
                <div>{successMsg}</div>
              </div>
            ) : (
              <form onSubmit={submitContribution} className="space-y-4">
                <div className="bg-[#f8fafc] p-4 rounded-2xl border border-gray-200 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Mandi Benchmark:</span>
                    <span className="font-bold">₹{selectedPool.mandiBenchmark}/kg</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Cooperative Offer Price:</span>
                    <span className="font-bold text-[#036c42]">₹{selectedPool.offeredPricePerKg}/kg</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Buyer Target:</span>
                    <span className="font-semibold text-right">{selectedPool.buyerTarget}</span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-[#334155]">
                    Quantity to Pledge (kg / Quintals)
                  </label>
                  <input
                    type="number"
                    min="50"
                    max="10000"
                    value={contributionKg}
                    onChange={(e) => setContributionKg(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 text-sm font-bold text-[#051d30] focus:border-[#036c42] outline-none"
                    required
                  />
                  <p className="text-[11px] text-gray-500">
                    Estimated Return: <strong className="text-[#036c42]">₹{(Number(contributionKg || 0) * selectedPool.offeredPricePerKg).toLocaleString()}</strong> (Direct to Bank Account upon delivery inspection)
                  </p>
                </div>

                <div className="pt-2 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setShowJoinModal(false)}
                    className="flex-1 py-3 border border-gray-300 rounded-xl text-xs font-bold text-gray-700 hover:bg-gray-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3 bg-[#036c42] hover:bg-[#025835] text-white rounded-xl text-xs font-bold shadow-md cursor-pointer transition flex items-center justify-center gap-1.5"
                  >
                    <TrendingUp className="w-4 h-4" />
                    Confirm Pledge
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
