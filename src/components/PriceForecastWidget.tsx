import React, { useState } from 'react';
import { TrendingUp, CloudSun, Calendar, ArrowUpRight, AlertCircle, CheckCircle2, ShieldCheck } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Language } from '../utils/translations';

interface PriceForecastWidgetProps {
  language: Language;
}

export const PriceForecastWidget: React.FC<PriceForecastWidgetProps> = ({ language: _language }) => {
  const [selectedCommodity, setSelectedCommodity] = useState<'Tomato' | 'Onion' | 'Wheat' | 'Soybean'>('Tomato');

  const forecastData = {
    Tomato: {
      currentPrice: 32,
      predictedPrice15Days: 38,
      predictedPrice30Days: 42,
      recommendation: 'WAIT & HOLD (Expected +25% rise due to unseasonal rain forecast)',
      confidence: 88,
      weatherFactor: 'Heavy monsoon showers expected in Nashik & Pune districts next week.',
      demandFactor: 'Festival wedding season demand surging by 35% in Mumbai wholesale market.',
      chart: [
        { week: 'Wk 1 (Past)', price: 28 },
        { week: 'Wk 2 (Past)', price: 30 },
        { week: 'Current', price: 32 },
        { week: 'Wk 4 (Forecast)', price: 36 },
        { week: 'Wk 5 (Forecast)', price: 39 },
        { week: 'Wk 6 (Forecast)', price: 42 },
      ],
    },
    Onion: {
      currentPrice: 26,
      predictedPrice15Days: 24,
      predictedPrice30Days: 22,
      recommendation: 'SELL NOW (Buffer stock release expected to lower prices)',
      confidence: 92,
      weatherFactor: 'Favorable sunny weather across Lasalgaon and Solapur.',
      demandFactor: 'Export restrictions stable; domestic supply peaking.',
      chart: [
        { week: 'Wk 1 (Past)', price: 31 },
        { week: 'Wk 2 (Past)', price: 29 },
        { week: 'Current', price: 26 },
        { week: 'Wk 4 (Forecast)', price: 25 },
        { week: 'Wk 5 (Forecast)', price: 23 },
        { week: 'Wk 6 (Forecast)', price: 22 },
      ],
    },
    Wheat: {
      currentPrice: 36,
      predictedPrice15Days: 37,
      predictedPrice30Days: 38,
      recommendation: 'HOLD IN WAREHOUSE (Steady upward trend)',
      confidence: 85,
      weatherFactor: 'Normal temperature in Vidarbha.',
      demandFactor: 'Institutional flour mills procuring buffer inventory.',
      chart: [
        { week: 'Wk 1 (Past)', price: 34 },
        { week: 'Wk 2 (Past)', price: 35 },
        { week: 'Current', price: 36 },
        { week: 'Wk 4 (Forecast)', price: 36.5 },
        { week: 'Wk 5 (Forecast)', price: 37.2 },
        { week: 'Wk 6 (Forecast)', price: 38 },
      ],
    },
    Soybean: {
      currentPrice: 46,
      predictedPrice15Days: 45,
      predictedPrice30Days: 49,
      recommendation: 'HOLD 30 DAYS (Global edible oil demand spike)',
      confidence: 81,
      weatherFactor: 'Normal rainfall in Marathwada.',
      demandFactor: 'Crushers demand high for upcoming festive season.',
      chart: [
        { week: 'Wk 1 (Past)', price: 44 },
        { week: 'Wk 2 (Past)', price: 45 },
        { week: 'Current', price: 46 },
        { week: 'Wk 4 (Forecast)', price: 45.5 },
        { week: 'Wk 5 (Forecast)', price: 47 },
        { week: 'Wk 6 (Forecast)', price: 49 },
      ],
    },
  };

  const item = forecastData[selectedCommodity];
  const isWait = item.recommendation.includes('WAIT') || item.recommendation.includes('HOLD');

  return (
    <div className="bg-white border border-[#e2e8f0] rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 pb-5">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 bg-[#036c42]/10 px-3 py-1 rounded-full text-xs font-bold text-[#036c42]">
            <TrendingUp className="w-4 h-4" />
            <span>AI Price Forecasting & Weather Intelligence</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-[#051d30]">
            Market Price Trend & "Sell Now vs Wait" Advisory
          </h2>
          <p className="text-xs text-gray-500 font-medium">
            Powered by Agmarknet historical data + IMD weather forecasts + seasonal festival demand models.
          </p>
        </div>

        {/* Commodity selector */}
        <div className="flex bg-[#f8fafc] border border-gray-200 p-1.5 rounded-xl gap-1">
          {(['Tomato', 'Onion', 'Wheat', 'Soybean'] as const).map((c) => (
            <button
              key={c}
              onClick={() => setSelectedCommodity(c)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                selectedCommodity === c ? 'bg-[#036c42] text-white shadow-xs' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Main advisory banner */}
      <div className={`p-5 rounded-2xl border flex flex-col sm:flex-row items-center justify-between gap-4 ${
        isWait ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-amber-50 border-amber-200 text-amber-900'
      }`}>
        <div className="flex items-center gap-3 text-center sm:text-left">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 font-bold ${
            isWait ? 'bg-emerald-600 text-white' : 'bg-amber-600 text-white'
          }`}>
            {isWait ? '⏳' : '🚀'}
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider opacity-80">AI Recommendation Engine</div>
            <div className="text-base sm:text-lg font-black">{item.recommendation}</div>
            <div className="text-xs opacity-90 mt-0.5">Model Confidence Score: <strong>{item.confidence}%</strong></div>
          </div>
        </div>
        <div className="bg-white/80 backdrop-blur-xs px-4 py-3 rounded-xl border border-black/5 text-center shrink-0">
          <div className="text-[10px] text-gray-500 uppercase font-bold">30-Day Forecast Peak</div>
          <div className="text-xl font-black text-[#036c42]">₹{item.predictedPrice30Days}/kg</div>
        </div>
      </div>

      {/* Grid of Chart + Factors */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trend Graph */}
        <div className="lg:col-span-2 bg-[#f8fafc] border border-gray-200 rounded-2xl p-5 space-y-3">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-600">
              {selectedCommodity} 6-Week Price Trajectory (Historical + Forecast)
            </h3>
            <span className="text-xs text-[#036c42] font-bold bg-emerald-100 px-2 py-0.5 rounded-md">
              Agmarknet Feed
            </span>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={item.chart}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="week" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} domain={['dataMin - 3', 'dataMax + 3']} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                />
                <Line
                  type="monotone"
                  dataKey="price"
                  stroke="#036c42"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#036c42' }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Weather & Demand Factors */}
        <div className="space-y-4">
          <div className="bg-gray-50 border border-gray-200 rounded-2xl p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[#051d30]">
              <CloudSun className="w-4 h-4 text-amber-600" />
              <span>IMD Weather Impact</span>
            </div>
            <p className="text-xs text-gray-600 leading-relaxed">{item.weatherFactor}</p>
          </div>

          <div className="bg-gray-50 border border-gray-200 rounded-2xl p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[#051d30]">
              <Calendar className="w-4 h-4 text-[#036c42]" />
              <span>Seasonal Demand & Mandi Arrivals</span>
            </div>
            <p className="text-xs text-gray-600 leading-relaxed">{item.demandFactor}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
