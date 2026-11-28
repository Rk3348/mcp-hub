import React, { useState } from 'react';
import {
  ArrowLeft,
  TrendingUp,
  Percent,
  Tag,
  Users,
  Award,
  ArrowUpRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { ScreenId } from '../../types';

interface FarmerAnalyticsProps {
  setCurrentScreen: (screen: ScreenId) => void;
}

export const FarmerAnalytics: React.FC<FarmerAnalyticsProps> = ({
  setCurrentScreen,
}) => {
  const [period, setPeriod] = useState<'month' | 'season' | 'all'>('month');

  const salesTrend = [
    { day: 'Day 1', sales: 15000 },
    { day: 'Day 5', sales: 28000 },
    { day: 'Day 10', sales: 42000 },
    { day: 'Day 15', sales: 78000 },
    { day: 'Day 20', sales: 135000 },
    { day: 'Day 25', sales: 195000 },
    { day: 'Day 30', sales: 250000 },
  ];

  const cropBreakdown = [
    { crop: 'Tomatoes (Hybrid F1)', amount: 280000, percentage: 92, color: '#036c42' },
    { crop: 'Onions (Red Garwa)', amount: 210000, percentage: 75, color: '#006397' },
    { crop: 'Sharbati Wheat', amount: 140000, percentage: 50, color: '#fc8f34' },
    { crop: 'Green Chilli G4', amount: 85000, percentage: 30, color: '#16a34a' },
  ];

  return (
    <div className="max-w-4xl mx-auto pb-16 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setCurrentScreen('dashboard')}
            className="w-10 h-10 rounded-full bg-white border border-[#e2e8f0] flex items-center justify-center text-[#051d30] hover:bg-gray-50 transition shadow-xs cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-xl lg:text-2xl font-bold text-[#051d30]">
              Farmer Revenue & Trade Analytics
            </h1>
            <p className="text-xs text-[#64748b]">
              Real-time yield profitability, pricing margins, and buyer retention
            </p>
          </div>
        </div>

        {/* Time Period Selector Tabs matching spec */}
        <div className="flex items-center bg-white border border-[#cbd5e1] p-1 rounded-xl shadow-xs text-xs font-bold self-start sm:self-auto">
          <button
            onClick={() => setPeriod('month')}
            className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
              period === 'month' ? 'bg-[#036c42] text-white' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            This Month
          </button>
          <button
            onClick={() => setPeriod('season')}
            className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
              period === 'season' ? 'bg-[#036c42] text-white' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Kharif Season
          </button>
          <button
            onClick={() => setPeriod('all')}
            className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
              period === 'all' ? 'bg-[#036c42] text-white' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            All Time
          </button>
        </div>
      </div>

      {/* 3 Performance Cards matching spec */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Card 1: Sales Performance */}
        <div className="bg-white border border-[#e2e8f0] rounded-2xl p-5 shadow-[0_2px_4px_rgba(52,73,94,0.06)] flex flex-col justify-between">
          <div>
            <span className="text-xs font-semibold text-[#64748b]">Total Net Earnings</span>
            <div className="text-2xl lg:text-3xl font-extrabold text-[#036c42] mt-1">
              ₹2,50,000
            </div>
            <p className="text-xs text-[#036c42] font-bold flex items-center gap-1 mt-1">
              <ArrowUpRight className="w-3.5 h-3.5" />
              Up 15% from last month
            </p>
          </div>
          <div className="h-10 w-full mt-3">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesTrend}>
                <Area type="monotone" dataKey="sales" stroke="#036c42" fill="#eaf4ee" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Card 2: Conversion Rate */}
        <div className="bg-white border border-[#e2e8f0] rounded-2xl p-5 shadow-[0_2px_4px_rgba(52,73,94,0.06)] flex flex-col justify-between">
          <div>
            <span className="text-xs font-semibold text-[#64748b]">Offer to Deal Conversion</span>
            <div className="text-2xl lg:text-3xl font-extrabold text-[#006397] mt-1">
              68%
            </div>
            <p className="text-xs text-[#64748b] font-medium mt-1">
              12 offers received, 8 deals closed
            </p>
          </div>
          <div className="w-full bg-[#edf4ff] h-2 rounded-full overflow-hidden mt-4">
            <div className="bg-[#006397] h-full rounded-full w-[68%]"></div>
          </div>
        </div>

        {/* Card 3: Average Price */}
        <div className="bg-white border border-[#e2e8f0] rounded-2xl p-5 shadow-[0_2px_4px_rgba(52,73,94,0.06)] flex flex-col justify-between">
          <div>
            <span className="text-xs font-semibold text-[#64748b]">Average Realized Price</span>
            <div className="text-2xl lg:text-3xl font-extrabold text-[#944a00] mt-1">
              ₹38.5 / kg
            </div>
            <p className="text-xs text-[#036c42] font-bold flex items-center gap-1 mt-1">
              +₹3.50 above APMC average
            </p>
          </div>
          <span className="text-[11px] font-semibold text-[#944a00] bg-[#fff7ed] px-2.5 py-1 rounded-lg border border-[#fed7aa] self-start mt-2">
            Quality Grade A Premium
          </span>
        </div>
      </div>

      {/* Sales Trend Chart Full Width */}
      <div className="bg-white border border-[#e2e8f0] rounded-2xl p-6 shadow-[0_2px_4px_rgba(52,73,94,0.06)] space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-[#051d30]">Cumulative Trade Revenue (30 Days)</h2>
            <p className="text-xs text-[#64748b]">Direct bank escrow deposits through MCP Hub</p>
          </div>
          <span className="text-xs font-bold text-[#036c42] bg-[#eaf4ee] px-3 py-1 rounded-lg">
            ₹2.5L Total Payout
          </span>
        </div>

        <div className="h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={salesTrend}>
              <defs>
                <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#036c42" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#036c42" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="day" tickLine={false} axisLine={{ stroke: '#e2e8f0' }} tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <YAxis tickLine={false} axisLine={false} tickFormatter={(val) => `₹${val / 1000}k`} tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <Tooltip
                formatter={(val: any) => [`₹${val.toLocaleString('en-IN')}`, 'Revenue']}
                contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }}
              />
              <Area type="monotone" dataKey="sales" stroke="#036c42" strokeWidth={3} fillOpacity={1} fill="url(#salesGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Performers Horizontal Breakdown */}
      <div className="bg-white border border-[#e2e8f0] rounded-2xl p-6 shadow-[0_2px_4px_rgba(52,73,94,0.06)] space-y-4">
        <h2 className="text-base font-bold text-[#051d30]">
          Best Selling Agricultural Produce
        </h2>

        <div className="space-y-4">
          {cropBreakdown.map((item, idx) => (
            <div key={idx} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-[#051d30] font-bold">{item.crop}</span>
                <span className="text-[#036c42] font-bold">₹{item.amount.toLocaleString('en-IN')}</span>
              </div>
              <div className="w-full bg-[#f1f5f9] h-2.5 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${item.percentage}%`, backgroundColor: item.color }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Buyer Network Cards matching spec */}
      <div className="bg-white border border-[#e2e8f0] rounded-2xl p-5 shadow-[0_2px_4px_rgba(52,73,94,0.06)] space-y-3">
        <h2 className="text-base font-bold text-[#051d30]">
          Institutional Buyer Network
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
          <div className="bg-[#eaf4ee] p-4 rounded-xl border border-[#c6e9d4]">
            <div className="text-2xl font-extrabold text-[#036c42]">8</div>
            <div className="text-xs font-bold text-[#036c42] mt-0.5">Repeat Institutional Buyers</div>
          </div>

          <div className="bg-[#edf4ff] p-4 rounded-xl border border-[#cce5ff]">
            <div className="text-2xl font-extrabold text-[#006397]">4</div>
            <div className="text-xs font-bold text-[#006397] mt-0.5">New Contracts Added</div>
          </div>

          <div className="bg-[#fff7ed] p-4 rounded-xl border border-[#fed7aa]">
            <div className="text-2xl font-extrabold text-[#944a00]">12</div>
            <div className="text-xs font-bold text-[#944a00] mt-0.5">Total Deals Settled</div>
          </div>
        </div>
      </div>
    </div>
  );
};
