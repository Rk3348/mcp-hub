import React, { useState } from 'react';
import {
  MapPin,
  Globe,
  ChevronDown,
  Search,
  Phone,
  HelpCircle,
  FileText,
  BarChart3,
  Store,
  Briefcase,
  Shield,
  Package,
  HandCoins,
  TrendingUp,
  MessageSquare,
  User,
  PlusCircle,
  CheckCircle2,
  Bell,
  Sun,
  Moon
} from 'lucide-react';
import { ScreenId, UserRole } from '../types';
import { Language, TRANSLATIONS } from '../utils/translations';

interface AgriConnectHeaderProps {
  currentScreen: ScreenId;
  setCurrentScreen: (screen: ScreenId) => void;
  role: UserRole;
  setRole: (role: UserRole) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  unreadCount?: number;
  unreadNotificationsCount?: number;
  locationName?: string;
  setLocationName?: (loc: string) => void;
  onOpenNotifications?: () => void;
  onSearchSubmit?: (query: string) => void;
}

export const AgriConnectHeader: React.FC<AgriConnectHeaderProps> = ({
  currentScreen,
  setCurrentScreen,
  role,
  setRole,
  language,
  setLanguage,
  unreadCount = 0,
  unreadNotificationsCount,
  locationName = 'Nashik APMC Mandi',
  setLocationName,
  onOpenNotifications,
  onSearchSubmit,
}) => {
  const activeUnread = unreadNotificationsCount ?? unreadCount;
  const t = TRANSLATIONS[language];
  const [fontSize, setFontSize] = useState<'normal' | 'large' | 'xlarge'>('normal');
  const [highContrast, setHighContrast] = useState(false);
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showLocationMenu, setShowLocationMenu] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const locations = [
    'Nashik APMC Mandi, MH',
    'Lasalgaon Onion Market, MH',
    'Pune Gultekdi Mandi, MH',
    'Vashi Mumbai APMC, MH',
    'Nagpur Mandi, MH',
    'Indore APMC, MP'
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      if (onSearchSubmit) {
        onSearchSubmit(searchQuery.trim());
      }
      setCurrentScreen('marketplace');
    }
  };

  const getRoleBadge = () => {
    switch (role) {
      case 'farmer':
        return { label: 'Farmer Portal', color: 'bg-[#138808] text-white' };
      case 'buyer':
        return { label: 'Buyer Portal', color: 'bg-[#FF9933] text-white' };
      case 'operator':
        return { label: 'Mandi Operator', color: 'bg-[#0B3D6B] text-white' };
      case 'admin':
        return { label: 'Officer / Admin', color: 'bg-[#D32F2F] text-white' };
      default:
        return { label: 'Citizen Portal', color: 'bg-gray-700 text-white' };
    }
  };

  const badge = getRoleBadge();

  return (
    <header className={`w-full bg-white ${highContrast ? 'bg-black text-white border-yellow-400' : 'text-[#212529]'} font-['Roboto',sans-serif] border-b border-gray-300 shadow-sm transition-colors duration-200`}>
      {/* 1. Thin Tricolor Accent Bar */}
      <div className="h-1.5 w-full flex">
        <div className="h-full w-1/3 bg-[#FF9933]"></div>
        <div className="h-full w-1/3 bg-white border-y border-gray-200"></div>
        <div className="h-full w-1/3 bg-[#138808]"></div>
      </div>

      {/* 2. Utility Bar (Skip to Main, Font Size, Contrast, Language) */}
      <div className="bg-[#F1F3F4] border-b border-gray-200 px-4 py-1 text-xs">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          {/* Skip to Main & Government Info */}
          <div className="flex items-center gap-3">
            <a 
              href="#main-content" 
              className="text-[#0B3D6B] font-medium hover:underline focus:ring-2 focus:ring-[#0B3D6B] px-1"
            >
              Skip to Main Content
            </a>
            <span className="text-gray-400">|</span>
            <span className="text-gray-600 font-medium hidden sm:inline">
              🇮🇳 Official Government of India Portal (eNAM / Digital India Initiative)
            </span>
          </div>

          {/* Controls: Text Size, Contrast, Language, Login */}
          <div className="flex items-center gap-3 ml-auto">
            {/* Text Size Control */}
            <div className="flex items-center border border-gray-300 rounded overflow-hidden bg-white">
              <button 
                onClick={() => setFontSize('normal')}
                className={`px-1.5 py-0.5 text-xs font-bold hover:bg-gray-100 ${fontSize === 'normal' ? 'bg-[#0B3D6B] text-white' : 'text-gray-700'}`}
                title="Normal Font Size"
              >
                A-
              </button>
              <button 
                onClick={() => setFontSize('large')}
                className={`px-1.5 py-0.5 text-xs font-bold hover:bg-gray-100 ${fontSize === 'large' ? 'bg-[#0B3D6B] text-white' : 'text-gray-700'}`}
                title="Medium Font Size"
              >
                A
              </button>
              <button 
                onClick={() => setFontSize('xlarge')}
                className={`px-1.5 py-0.5 text-xs font-bold hover:bg-gray-100 ${fontSize === 'xlarge' ? 'bg-[#0B3D6B] text-white' : 'text-gray-700'}`}
                title="Large Font Size"
              >
                A+
              </button>
            </div>

            {/* High Contrast Toggle */}
            <button
              onClick={() => setHighContrast(!highContrast)}
              className="flex items-center gap-1 px-2 py-0.5 border border-gray-300 rounded bg-white hover:bg-gray-100 font-medium text-gray-700"
              title="Toggle High Contrast Mode"
            >
              <Sun className="w-3 h-3 text-amber-600" />
              <span className="text-[11px]">Contrast</span>
            </button>

            {/* Language Switcher */}
            <div className="relative">
              <button
                onClick={() => setShowLangMenu(!showLangMenu)}
                className="flex items-center gap-1 px-2 py-0.5 border border-gray-300 rounded bg-white hover:bg-gray-100 font-medium text-gray-700"
              >
                <Globe className="w-3 h-3 text-[#138808]" />
                <span>{language === 'en' ? 'English' : language === 'hi' ? 'हिंदी' : 'मराठी'}</span>
                <ChevronDown className="w-3 h-3" />
              </button>

              {showLangMenu && (
                <div className="absolute right-0 mt-1 w-36 bg-white rounded shadow-lg border border-gray-300 py-1 z-50 text-xs text-gray-800">
                  <button
                    onClick={() => { setLanguage('en'); setShowLangMenu(false); }}
                    className={`w-full px-3 py-1.5 text-left hover:bg-gray-100 ${language === 'en' ? 'font-bold text-[#0B3D6B] bg-blue-50' : ''}`}
                  >
                    English (EN)
                  </button>
                  <button
                    onClick={() => { setLanguage('hi'); setShowLangMenu(false); }}
                    className={`w-full px-3 py-1.5 text-left hover:bg-gray-100 ${language === 'hi' ? 'font-bold text-[#0B3D6B] bg-blue-50' : ''}`}
                  >
                    हिंदी (Hindi)
                  </button>
                  <button
                    onClick={() => { setLanguage('mr'); setShowLangMenu(false); }}
                    className={`w-full px-3 py-1.5 text-left hover:bg-gray-100 ${language === 'mr' ? 'font-bold text-[#0B3D6B] bg-blue-50' : ''}`}
                  >
                    मराठी (Marathi)
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 3. Main Government Header (National Emblem, Ministry Title, Digital India Badge) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Left: National Emblem Badge & Title */}
        <div 
          onClick={() => setCurrentScreen('dashboard')}
          className="flex items-center gap-3.5 cursor-pointer group"
        >
          {/* National Emblem Placeholder Badge */}
          <div className="w-12 h-12 rounded-full bg-[#0B3D6B] text-white flex items-center justify-center font-bold text-lg shadow-inner border-2 border-[#FF9933] shrink-0">
            🇮🇳
          </div>

          <div>
            <div className="text-[11px] font-bold text-[#5c6873] uppercase tracking-wider">
              Government of India
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-[#0B3D6B] tracking-tight group-hover:text-[#082a4d] transition">
              Ministry of Agriculture & Farmers Welfare
            </h1>
            <div className="text-xs font-semibold text-[#138808]">
              Department of Agriculture & Cooperation • e-NAM Mandi Network
            </div>
          </div>
        </div>

        {/* Right: Digital India Badge & Role/Auth Actions */}
        <div className="flex items-center gap-4">
          {/* Digital India Badge Placeholder */}
          <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 bg-gray-100 border border-gray-300 rounded text-xs font-bold text-[#0B3D6B]">
            <span className="text-sm">🌐</span>
            <span>DIGITAL INDIA • e-NAM</span>
          </div>

          {/* Role Switcher Menu */}
          <div className="relative">
            <button
              onClick={() => setShowRoleMenu(!showRoleMenu)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-bold shadow-sm transition ${badge.color} cursor-pointer`}
            >
              <span>{badge.label}</span>
              <ChevronDown className="w-3 h-3" />
            </button>

            {showRoleMenu && (
              <div className="absolute right-0 mt-2 w-52 bg-white rounded shadow-xl border border-gray-300 py-1 z-50 text-xs text-gray-900">
                <div className="px-3 py-1.5 text-[10px] uppercase font-bold text-gray-400 border-b border-gray-200">
                  Select User Role / Portal
                </div>
                <button
                  onClick={() => { setRole('farmer'); setCurrentScreen('dashboard'); setShowRoleMenu(false); }}
                  className={`w-full px-3 py-2 text-left flex items-center justify-between hover:bg-gray-100 ${role === 'farmer' ? 'font-bold text-[#138808] bg-green-50' : ''}`}
                >
                  <span>Farmer Portal (Producer)</span>
                  {role === 'farmer' && <CheckCircle2 className="w-3.5 h-3.5 text-[#138808]" />}
                </button>
                <button
                  onClick={() => { setRole('buyer'); setCurrentScreen('buyer_dashboard'); setShowRoleMenu(false); }}
                  className={`w-full px-3 py-2 text-left flex items-center justify-between hover:bg-gray-100 ${role === 'buyer' ? 'font-bold text-[#FF9933] bg-orange-50' : ''}`}
                >
                  <span>Buyer Portal (Institutional)</span>
                  {role === 'buyer' && <CheckCircle2 className="w-3.5 h-3.5 text-[#FF9933]" />}
                </button>
                <button
                  onClick={() => { setRole('admin'); setCurrentScreen('admin_dashboard'); setShowRoleMenu(false); }}
                  className={`w-full px-3 py-2 text-left flex items-center justify-between hover:bg-gray-100 ${role === 'admin' ? 'font-bold text-[#D32F2F] bg-red-50' : ''}`}
                >
                  <span>Officer / Mandi Admin</span>
                  {role === 'admin' && <CheckCircle2 className="w-3.5 h-3.5 text-[#D32F2F]" />}
                </button>
              </div>
            )}
          </div>

          {/* Login / Auth Button */}
          <button
            onClick={() => setCurrentScreen('auth')}
            className="px-3 py-1.5 bg-[#0B3D6B] hover:bg-[#082a4d] text-white text-xs font-bold rounded shadow transition cursor-pointer"
          >
            Log In / Register
          </button>
        </div>
      </div>

      {/* 4. Primary Dark Navy Navigation Bar (#0B3D6B) */}
      <nav className="w-full bg-[#0B3D6B] text-white font-medium text-xs sm:text-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between">
          <div className="flex items-center flex-wrap">
            {/* Home */}
            <button
              onClick={() => setCurrentScreen(role === 'buyer' ? 'buyer_dashboard' : 'dashboard')}
              className={`px-3 py-3 hover:bg-[#082a4d] transition border-b-4 ${currentScreen === 'dashboard' || currentScreen === 'buyer_dashboard' ? 'border-[#FF9933] bg-[#082a4d]' : 'border-transparent'} cursor-pointer font-semibold`}
            >
              Home
            </button>

            {/* Farmer Services */}
            <button
              onClick={() => setCurrentScreen('my_listings')}
              className={`px-3 py-3 hover:bg-[#082a4d] transition border-b-4 ${currentScreen === 'my_listings' || currentScreen === 'add_crop' ? 'border-[#FF9933] bg-[#082a4d]' : 'border-transparent'} cursor-pointer font-semibold`}
            >
              Farmer Services
            </button>

            {/* Buyer Services */}
            <button
              onClick={() => setCurrentScreen('find_buyers')}
              className={`px-3 py-3 hover:bg-[#082a4d] transition border-b-4 ${currentScreen === 'find_buyers' ? 'border-[#FF9933] bg-[#082a4d]' : 'border-transparent'} cursor-pointer font-semibold`}
            >
              Buyer Services
            </button>

            {/* Market Prices */}
            <button
              onClick={() => setCurrentScreen('market_prices')}
              className={`px-3 py-3 hover:bg-[#082a4d] transition border-b-4 ${currentScreen === 'market_prices' ? 'border-[#FF9933] bg-[#082a4d]' : 'border-transparent'} cursor-pointer font-semibold`}
            >
              Market Prices & eNAM
            </button>

            {/* Schemes & Notifications */}
            <button
              onClick={() => setCurrentScreen('analytics')}
              className={`px-3 py-3 hover:bg-[#082a4d] transition border-b-4 ${currentScreen === 'analytics' ? 'border-[#FF9933] bg-[#082a4d]' : 'border-transparent'} cursor-pointer font-semibold`}
            >
              Schemes & Reports
            </button>

            {/* Escrow & Orders */}
            <button
              onClick={() => setCurrentScreen('orders')}
              className={`px-3 py-3 hover:bg-[#082a4d] transition border-b-4 ${currentScreen === 'orders' ? 'border-[#FF9933] bg-[#082a4d]' : 'border-transparent'} cursor-pointer font-semibold`}
            >
              Escrow & Orders
            </button>

            {/* Help & Support */}
            <button
              onClick={() => setCurrentScreen('messages')}
              className={`px-3 py-3 hover:bg-[#082a4d] transition border-b-4 ${currentScreen === 'messages' ? 'border-[#FF9933] bg-[#082a4d]' : 'border-transparent'} cursor-pointer font-semibold`}
            >
              Help & Support
            </button>
          </div>

          {/* Search bar inside navigation */}
          <form onSubmit={handleSearch} className="py-2 flex items-center max-w-xs w-full sm:w-auto">
            <div className="relative w-full flex items-center">
              <input
                type="text"
                placeholder="Search crop, mandi, buyer..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white text-gray-900 placeholder-gray-500 text-xs px-3 py-1.5 rounded-l focus:outline-none"
              />
              <button
                type="submit"
                className="bg-[#FF9933] hover:bg-[#e08628] text-white px-3 py-1.5 rounded-r font-bold transition cursor-pointer"
              >
                <Search className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        </div>
      </nav>

      {/* 5. Scrolling Marquee / Ticker Bar */}
      <div className="bg-[#FFF3E0] border-b border-orange-200 text-[#212529] px-4 py-1.5 text-xs font-semibold flex items-center gap-3 overflow-hidden">
        <span className="bg-[#FF9933] text-white px-2 py-0.5 rounded text-[11px] uppercase font-bold shrink-0">
          Latest Updates
        </span>
        <div className="whitespace-nowrap animate-marquee flex items-center gap-8 text-[#0B3D6B]">
          <span>📢 Onion MSP revised for Nashik division to ₹3,400/quintal for Grade-A export quality.</span>
          <span>📢 New farmer registration drive for Kharif 2026 underway at all APMC Mandis.</span>
          <span>📢 100% digital escrow deposit guarantee now mandatory for institutional buyer contracts.</span>
        </div>
      </div>
    </header>
  );
};
