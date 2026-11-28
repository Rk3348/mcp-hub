import React, { useState } from 'react';
import {
  CloudRain,
  Banknote,
  Package,
  Handshake,
  PlusCircle,
  ListFilter,
  TrendingUp,
  Search,
  Tag,
  CheckCircle2,
  Bell,
  ChevronDown,
  ArrowUpRight,
  Sparkles,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { CropListing, Offer, ScreenId } from '../../types';
import { Language, TRANSLATIONS } from '../../utils/translations';
import { MARKET_TREND_DATA } from '../../data/mockData';

interface FarmerDashboardProps {
  crops: CropListing[];
  offers: Offer[];
  setCurrentScreen: (screen: ScreenId) => void;
  language: Language;
  locationName?: string;
  onOpenSendOffer?: (crop: CropListing) => void;
  userAvatar?: string;
  farmerName?: string;
}

export const FarmerDashboard: React.FC<FarmerDashboardProps> = ({
  crops,
  offers,
  setCurrentScreen,
  language,
  locationName = 'Nashik, Maharashtra',
  userAvatar,
  farmerName,
}) => {
  const t = TRANSLATIONS[language];
  const [timeRange, setTimeRange] = useState<'30' | '7'>('30');
  const [isTimeDropdownOpen, setIsTimeDropdownOpen] = useState(false);

  const pendingOffersCount = offers.filter((o) => o.status === 'pending' || o.status === 'countered').length;
  const activeListingsCount = crops.filter((c) => c.status === 'verified').length;

  const chartData = timeRange === '30' ? MARKET_TREND_DATA : MARKET_TREND_DATA.slice(-4);

  return (
    <div className="dashboard-content space-y-6 max-w-7xl mx-auto pb-12">
      {/* Top Banner: Greeting & Profile Setup Progress */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div
            onClick={() => setCurrentScreen('profile')}
            className="w-12 h-12 rounded-2xl border-2 border-[#d6e1bf] overflow-hidden bg-[#edf3e1] shrink-0 shadow-sm cursor-pointer hover:border-[#87a943] transition flex items-center justify-center relative group"
            title="View & Edit Profile"
          >
            {userAvatar ? (
              <img
                src={userAvatar}
                alt={farmerName || 'Farmer'}
                className="w-full h-full object-cover group-hover:scale-105 transition"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-full h-full bg-[#315b2d] text-white font-extrabold text-lg flex items-center justify-center">
                {farmerName ? farmerName.charAt(0).toUpperCase() : 'F'}
              </div>
            )}
          </div>
          <div>
            <h1 className="text-[23px] lg:text-[26px] font-bold text-[#1c2b23] tracking-tight">
              {t.welcomeBack}{farmerName ? `, ${farmerName.split(' ')[0]}` : ''}!
            </h1>
            <p className="text-sm text-[#68756c] mt-1">
              {t.welcomeSub}
            </p>
          </div>
        </div>

        {/* Profile Setup Widget matching image */}
        <div className="surface-card rounded-2xl px-4 py-3 flex items-center gap-4 min-w-[260px] self-start md:self-auto">
          <div className="flex-1">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-[#334155] font-medium">{t.profileSetup}</span>
              <span className="font-bold text-[#315b2d]">85%</span>
            </div>
            <div className="w-full bg-[#edf4ff] h-2 rounded-full overflow-hidden">
              <div className="bg-[#87a943] h-full rounded-full w-[85%] transition-all duration-500"></div>
            </div>
          </div>
          <button
            onClick={() => setCurrentScreen('profile')}
            className="text-xs font-bold text-[#8a682e] hover:text-[#654b1e] hover:underline whitespace-nowrap cursor-pointer"
          >
            {t.complete}
          </button>
        </div>
      </div>

      {/* 4 Stat Cards Row matching uploaded screenshot */}
      <div className="dashboard-stats grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Weather */}
        <div 
          onClick={() => setCurrentScreen('market_prices')}
          className="metric-card surface-card card-hover rounded-2xl p-5 cursor-pointer flex flex-col justify-between"
        >
          <div className="flex items-start justify-between">
            <div className="w-10 h-10 rounded-xl bg-[#f7f1e4] flex items-center justify-center text-[#92713a]">
              <CloudRain className="w-5 h-5" />
            </div>
            <span className="text-xs font-semibold text-[#64748b]">{(locationName || 'Nashik, Maharashtra').split(',')[0]}</span>
          </div>
          <div className="mt-4">
            <div className="text-[27px] font-bold text-[#1c2b23] leading-none">24°C</div>
            <div className="text-xs font-medium text-[#64748b] mt-1">{t.weatherRainy}</div>
          </div>
        </div>

        {/* Card 2: Today's Earnings */}
        <div 
          onClick={() => setCurrentScreen('analytics')}
          className="metric-card surface-card card-hover rounded-2xl p-5 cursor-pointer flex flex-col justify-between"
        >
          <div className="flex items-start justify-between">
            <div className="w-10 h-10 rounded-xl bg-[#eef4df] flex items-center justify-center text-[#315b2d]">
              <Banknote className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-bold text-[#315b2d] bg-[#eef4df] px-2 py-0.5 rounded-full flex items-center gap-0.5">
              +14% <ArrowUpRight className="w-3 h-3" />
            </span>
          </div>
          <div className="mt-4">
            <div className="text-[27px] font-bold text-[#315b2d] leading-none">₹12,450</div>
            <div className="text-xs font-medium text-[#64748b] mt-1">{t.todaysEarnings}</div>
          </div>
        </div>

        {/* Card 3: Active Listings */}
        <div 
          onClick={() => setCurrentScreen('marketplace')}
          className="metric-card surface-card card-hover rounded-2xl p-5 cursor-pointer flex flex-col justify-between"
        >
          <div className="flex items-start justify-between">
            <div className="w-10 h-10 rounded-xl bg-[#f7f1e4] flex items-center justify-center text-[#92713a]">
              <Package className="w-5 h-5" />
            </div>
            <span className="text-xs font-semibold text-[#64748b]">APMC Reg.</span>
          </div>
          <div className="mt-4">
            <div className="text-[28px] font-bold text-[#051d30] leading-none">{activeListingsCount}</div>
            <div className="text-xs font-medium text-[#64748b] mt-1">{t.activeListings}</div>
          </div>
        </div>

        {/* Card 4: Pending Offers with Orange Left Border & New Badge */}
        <div 
          onClick={() => setCurrentScreen('messages')}
          className="metric-card surface-card card-hover rounded-2xl p-5 cursor-pointer flex flex-col justify-between relative overflow-hidden before:absolute before:left-0 before:inset-y-0 before:w-1 before:bg-[#bd9145]"
        >
          <div className="flex items-start justify-between">
            <div className="w-10 h-10 rounded-xl bg-[#f7f1e4] flex items-center justify-center text-[#92713a]">
              <Handshake className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider bg-[#f8f1e3] text-[#765b2c] px-2 py-0.5 rounded-full">
              New
            </span>
          </div>
          <div className="mt-4">
            <div className="text-[28px] font-bold text-[#051d30] leading-none">{pendingOffersCount}</div>
            <div className="text-xs font-medium text-[#64748b] mt-1">{t.pendingOffers}</div>
          </div>
        </div>
      </div>

      {/* Main Content 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 8-Columns: Market Trends Interactive Line Graph matching uploaded image */}
        <div className="dashboard-panel surface-card lg:col-span-8 rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg lg:text-xl font-bold text-[#1c2b23]">
              {t.marketTrends}
            </h2>

            {/* Time period filter dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsTimeDropdownOpen(!isTimeDropdownOpen)}
                className="flex items-center gap-2 px-3 py-2 rounded-xl border border-[#e4e8dd] text-xs font-semibold text-[#46564a] bg-white hover:bg-[#f7f8f3] transition"
              >
                <span>{timeRange === '30' ? t.last30Days : t.last7Days}</span>
                <ChevronDown className="w-3.5 h-3.5 text-gray-500" />
              </button>

              {isTimeDropdownOpen && (
                <div className="absolute right-0 mt-1 w-36 bg-white border border-[#e4e8dd] rounded-xl shadow-lg py-1 z-20 text-xs">
                  <button
                    onClick={() => { setTimeRange('30'); setIsTimeDropdownOpen(false); }}
                    className={`w-full text-left px-3 py-1.5 hover:bg-gray-50 ${timeRange === '30' ? 'font-bold text-[#036c42]' : ''}`}
                  >
                    {t.last30Days}
                  </button>
                  <button
                    onClick={() => { setTimeRange('7'); setIsTimeDropdownOpen(false); }}
                    className={`w-full text-left px-3 py-1.5 hover:bg-gray-50 ${timeRange === '7' ? 'font-bold text-[#036c42]' : ''}`}
                  >
                    {t.last7Days}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Chart Canvas */}
          <div className="h-[290px] w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis 
                  dataKey="date" 
                  tickLine={false} 
                  axisLine={{ stroke: '#e2e8f0' }} 
                  tick={{ fill: '#94a3b8', fontSize: 11 }} 
                />
                <YAxis 
                  domain={[15, 55]} 
                  tickFormatter={(val) => `₹${val}/kg`}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  ticks={[20, 30, 40, 50]}
                />
                <Tooltip 
                  formatter={(value: any, name: any) => [`₹${value}/kg`, name === 'onions' ? 'Onions' : 'Tomatoes']}
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                />
                {/* Onions solid orange line matching image */}
                <Line 
                  type="monotone" 
                  dataKey="onions" 
                  name="Onions"
                  stroke="#bd9145" 
                  strokeWidth={3} 
                  dot={false}
                  activeDot={{ r: 5, fill: '#bd9145' }}
                />
                {/* Tomatoes dashed thick green line matching image */}
                <Line 
                  type="monotone" 
                  dataKey="tomatoes" 
                  name="Tomatoes"
                  stroke="#315b2d" 
                  strokeWidth={3} 
                  strokeDasharray="6 6"
                  dot={false}
                  activeDot={{ r: 5, fill: '#315b2d' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Legend Custom Row */}
          <div className="flex items-center justify-end gap-6 mt-4 pt-3 border-t border-gray-100 text-xs font-semibold">
            <div className="flex items-center gap-2">
              <span className="w-4 h-1 bg-[#bd9145] rounded-full"></span>
              <span className="text-[#334155]">{t.onions}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4 h-1 border-b-2 border-dashed border-[#315b2d]"></span>
              <span className="text-[#334155]">{t.tomatoes}</span>
            </div>
          </div>
        </div>

        {/* Right 4-Columns: Quick Actions & Recent Activity matching uploaded image */}
        <div className="lg:col-span-4 space-y-5">
          {/* Quick Actions Card */}
          <div className="dashboard-panel surface-card rounded-2xl p-5">
            <h3 className="text-base font-bold text-[#1c2b23] mb-4">
              {t.quickActions}
            </h3>

            {/* 2x2 Grid with soft blue backgrounds */}
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setCurrentScreen('add_crop')}
                className="bg-[#f7f8f3] hover:bg-[#eff3e7] text-[#24352a] p-4 rounded-xl flex flex-col items-center justify-center text-center transition group border border-[#e4e8dd] cursor-pointer"
              >
                <div className="w-9 h-9 rounded-xl bg-white text-[#315b2d] flex items-center justify-center mb-2 shadow-xs group-hover:scale-105 transition">
                  <PlusCircle className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold">{t.addCrop}</span>
              </button>

              <button
                onClick={() => setCurrentScreen('marketplace')}
                className="bg-[#f7f8f3] hover:bg-[#eff3e7] text-[#24352a] p-4 rounded-xl flex flex-col items-center justify-center text-center transition group border border-[#e4e8dd] cursor-pointer"
              >
                <div className="w-9 h-9 rounded-xl bg-white text-[#52715b] flex items-center justify-center mb-2 shadow-xs group-hover:scale-105 transition">
                  <ListFilter className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold">{t.myListings}</span>
              </button>

              <button
                onClick={() => setCurrentScreen('market_prices')}
                className="bg-[#f7f8f3] hover:bg-[#eff3e7] text-[#24352a] p-4 rounded-xl flex flex-col items-center justify-center text-center transition group border border-[#e4e8dd] cursor-pointer"
              >
                <div className="w-9 h-9 rounded-xl bg-white text-[#bd9145] flex items-center justify-center mb-2 shadow-xs group-hover:scale-105 transition">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold">{t.checkPrices}</span>
              </button>

              <button
                onClick={() => setCurrentScreen('find_buyers')}
                className="bg-[#f7f8f3] hover:bg-[#eff3e7] text-[#24352a] p-4 rounded-xl flex flex-col items-center justify-center text-center transition group border border-[#e4e8dd] cursor-pointer"
              >
                <div className="w-9 h-9 rounded-xl bg-white text-[#52715b] flex items-center justify-center mb-2 shadow-xs group-hover:scale-105 transition">
                  <Search className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold">{t.findBuyers}</span>
              </button>
            </div>
          </div>

          {/* Recent Activity Card */}
          <div className="dashboard-panel surface-card rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-[#1c2b23]">
                {t.recentActivity}
              </h3>
              <button
                onClick={() => setCurrentScreen('notifications')}
                className="text-xs font-bold text-[#315b2d] hover:underline cursor-pointer"
              >
                {t.viewAll}
              </button>
            </div>

            {/* Activity List matching uploaded screenshot */}
            <div className="space-y-3.5">
              {/* Item 1 */}
              <div 
                onClick={() => setCurrentScreen('messages')}
                className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-[#f7f8f3] transition cursor-pointer"
              >
                <div className="w-8 h-8 rounded-full bg-[#ffedd5] flex items-center justify-center text-[#ea580c] shrink-0 mt-0.5">
                  <Tag className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-[#051d30] truncate">
                    New offer received for Onions
                  </p>
                  <p className="text-[11px] text-[#64748b]">10 mins ago</p>
                </div>
              </div>

              {/* Item 2 */}
              <div 
                onClick={() => setCurrentScreen('marketplace')}
                className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-[#f7f8f3] transition cursor-pointer"
              >
                <div className="w-8 h-8 rounded-full bg-[#eaf4ee] flex items-center justify-center text-[#036c42] shrink-0 mt-0.5">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-[#051d30] truncate">
                    Tomato listing verified
                  </p>
                  <p className="text-[11px] text-[#64748b]">2 hours ago</p>
                </div>
              </div>

              {/* Item 3 */}
              <div 
                onClick={() => setCurrentScreen('market_prices')}
                className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-[#f7f8f3] transition cursor-pointer"
              >
                <div className="w-8 h-8 rounded-full bg-[#fee2e2] flex items-center justify-center text-[#ba1a1a] shrink-0 mt-0.5">
                  <Bell className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-[#051d30] truncate">
                    Price alert: Wheat up 5%
                  </p>
                  <p className="text-[11px] text-[#64748b]">Yesterday</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* APMC Mandi Live Ticker Strip */}
      <div className="bg-[#173c2f] rounded-2xl p-4 text-white shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3 border border-[#315b45]">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
          <span className="w-2.5 h-2.5 rounded-full bg-[#c6df62] ring-4 ring-[#c6df62]/15"></span>
          <Sparkles className="w-4 h-4 text-[#d9e99c]" />
          <span>APMC Live Price Ticker</span>
        </div>
        <div className="flex items-center gap-6 overflow-x-auto w-full sm:w-auto text-xs py-1">
          <div className="flex items-center gap-1.5 whitespace-nowrap">
            <span className="opacity-80">Tomato (Nashik):</span>
            <span className="font-bold">₹35/kg</span>
            <span className="text-[#81d8a4] font-bold">↑ +5%</span>
          </div>
          <div className="flex items-center gap-1.5 whitespace-nowrap">
            <span className="opacity-80">Onion (Lasalgaon):</span>
            <span className="font-bold">₹28/kg</span>
            <span className="text-[#ffdcc5] font-bold">↓ -3%</span>
          </div>
          <div className="flex items-center gap-1.5 whitespace-nowrap">
            <span className="opacity-80">Wheat (Jalna):</span>
            <span className="font-bold">₹38/kg</span>
            <span className="text-[#81d8a4] font-bold">↑ +2%</span>
          </div>
        </div>
      </div>
    </div>
  );
};
