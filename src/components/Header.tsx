import React, { useState } from 'react';
import {
  MapPin,
  Globe,
  ChevronDown,
  Search,
  Bell,
  Store,
  Building2,
  Briefcase,
  Shield,
  CheckCircle2,
  User,
  PlusCircle,
  FileText,
  MessageSquare,
  HandCoins,
  Package,
  TrendingUp,
  BarChart3
} from 'lucide-react';
import { ScreenId, UserRole } from '../types';
import { Language, TRANSLATIONS } from '../utils/translations';
import { VoiceAssistantButton } from './VoiceAssistantButton';

interface HeaderProps {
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
  userAvatar?: string;
  userName?: string;
}

export const Header: React.FC<HeaderProps> = ({
  currentScreen,
  setCurrentScreen,
  role,
  setRole,
  language,
  setLanguage,
  unreadCount = 0,
  unreadNotificationsCount,
  locationName = 'Nashik, Maharashtra',
  setLocationName,
  onOpenNotifications,
  onSearchSubmit,
  userAvatar,
  userName = '',
}) => {
  const activeUnread = unreadNotificationsCount ?? unreadCount;
  const t = TRANSLATIONS[language];
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showLocationMenu, setShowLocationMenu] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const locations = [
    'Nashik, Maharashtra',
    'Pune, Maharashtra',
    'Nagpur, Maharashtra',
    'Mumbai, Maharashtra',
    'Aurangabad, Maharashtra',
    'Indore, Madhya Pradesh'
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
        return { label: 'Farmer / Producer', color: 'bg-[#eef4df] text-[#315b2d] border-[#d8e5bb]' };
      case 'buyer':
        return { label: 'Institutional Buyer', color: 'bg-[#f8f1e3] text-[#765b2c] border-[#eadab8]' };
      case 'operator':
        return { label: 'Market Operator', color: 'bg-blue-50 text-blue-700 border-blue-200' };
      case 'admin':
        return { label: 'APMC Supervisor', color: 'bg-purple-50 text-purple-700 border-purple-200' };
      default:
        return { label: 'User', color: 'bg-gray-50 text-gray-700 border-gray-200' };
    }
  };

  const badge = getRoleBadge();

  return (
    <header className="w-full bg-white/95 backdrop-blur-xl border-b border-[#e4e8dd] sticky top-0 z-40 shadow-[0_3px_14px_rgba(16,43,34,0.04)]">
      <div className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8 h-[4.25rem] flex items-center justify-between gap-4">
        {/* Left: Logo & Title */}
        <div 
          onClick={() => setCurrentScreen(role === 'buyer' ? 'buyer_dashboard' : 'dashboard')}
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#173c2f] flex items-center justify-center text-white shadow-sm font-black text-lg ring-1 ring-[#173c2f]/10">
            🌾
          </div>
          <div>
            <div className="font-bold text-[#1c2b23] text-sm sm:text-base tracking-tight flex items-center gap-2 whitespace-nowrap">
              <span>MCP Hub</span>
              <span className="hidden md:inline-flex text-[10px] font-semibold bg-[#eff4df] text-[#42632e] px-2 py-0.5 rounded-full border border-[#dce8c3]">
                Live Market
              </span>
            </div>
            <div className="text-xs text-[#64748b] font-medium">
              {role === 'farmer' ? 'Farmer Portal' : role === 'buyer' ? 'Buyer Procurement' : 'Market Operator'}
            </div>
          </div>
        </div>

        {/* Center: Search Bar */}
        <form onSubmit={handleSearch} className="hidden md:flex items-center flex-1 max-w-md mx-4">
          <div className="relative w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search crops, mandi prices, or buyers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#f7f8f3] text-[#1c2b23] placeholder-[#8c978c] text-xs pl-10 pr-4 py-2.5 rounded-xl border border-[#e4e8dd] focus:outline-none focus:ring-2 focus:ring-[#b4d34c]/30 focus:border-[#86a644] transition"
            />
          </div>
        </form>

        {/* Right: Location, Notifications, Role Switcher, Profile */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          {/* Location Selector */}
          <div className="relative hidden sm:block">
            <button
              onClick={() => setShowLocationMenu(!showLocationMenu)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#e4e8dd] bg-white hover:bg-[#f7f8f3] text-xs font-semibold text-[#46564a] transition"
            >
              <MapPin className="w-3.5 h-3.5 text-[#036c42]" />
              <span className="truncate max-w-[120px]">{locationName.split(',')[0]}</span>
              <ChevronDown className="w-3 h-3 text-gray-400" />
            </button>

            {showLocationMenu && (
              <div className="absolute right-0 mt-2 w-52 bg-white rounded-2xl shadow-xl border border-[#e4e8dd] py-1.5 z-50 text-xs">
                <div className="px-3 py-1 font-bold text-[10px] uppercase text-gray-400 border-b border-gray-100">
                  Select Location / Mandi
                </div>
                {locations.map((loc) => (
                  <button
                    key={loc}
                    onClick={() => {
                      if (setLocationName) setLocationName(loc);
                      setShowLocationMenu(false);
                    }}
                    className={`w-full px-3 py-2 text-left hover:bg-gray-50 flex items-center gap-2 ${locationName === loc ? 'font-bold text-[#036c42] bg-emerald-50/50' : 'text-gray-700'}`}
                  >
                    <MapPin className="w-3.5 h-3.5 text-[#036c42]" />
                    <span>{loc}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Voice Assistant for Low Literacy */}
          <VoiceAssistantButton language={language} />

          {/* Notifications Button */}
          <button
            onClick={() => {
              if (onOpenNotifications) onOpenNotifications();
              else setCurrentScreen('messages');
            }}
            className="relative p-2.5 rounded-xl border border-[#e4e8dd] bg-white hover:bg-[#f7f8f3] text-[#526258] transition cursor-pointer"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            {activeUnread > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white font-bold text-[10px] rounded-full flex items-center justify-center">
                {activeUnread}
              </span>
            )}
          </button>

          {/* Role / Persona Switcher */}
          <div className="relative">
            <button
              onClick={() => setShowRoleMenu(!showRoleMenu)}
              className={`flex items-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-xl border text-[10px] sm:text-xs font-semibold transition ${badge.color} cursor-pointer`}
            >
              <span className="sm:hidden">{role === 'farmer' ? 'Farmer' : role === 'buyer' ? 'Buyer' : badge.label}</span>
              <span className="hidden sm:inline">{badge.label}</span>
              <ChevronDown className="w-3 h-3 opacity-70" />
            </button>

            {showRoleMenu && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-[#e4e8dd] py-1.5 z-50 text-xs">
                <div className="px-3 py-1.5 text-[10px] uppercase font-bold text-gray-400 border-b border-gray-100">
                  Switch Portal Persona
                </div>
                <button
                  onClick={() => { setRole('farmer'); setCurrentScreen('dashboard'); setShowRoleMenu(false); }}
                  className={`w-full px-3 py-2.5 text-left flex items-center justify-between hover:bg-[#f7f8f3] ${role === 'farmer' ? 'font-bold text-[#315b2d] bg-[#f0f5e5]' : 'text-gray-700'}`}
                >
                  <div className="flex items-center gap-2">
                    <Store className="w-3.5 h-3.5 text-[#315b2d]" />
                    <span>Farmer Portal</span>
                  </div>
                  {role === 'farmer' && <CheckCircle2 className="w-3.5 h-3.5 text-[#315b2d]" />}
                </button>
                <button
                  onClick={() => { setRole('buyer'); setCurrentScreen('buyer_dashboard'); setShowRoleMenu(false); }}
                  className={`w-full px-3 py-2.5 text-left flex items-center justify-between hover:bg-[#f7f8f3] ${role === 'buyer' ? 'font-bold text-[#765b2c] bg-[#faf5e9]' : 'text-gray-700'}`}
                >
                  <div className="flex items-center gap-2">
                    <Building2 className="w-3.5 h-3.5 text-amber-600" />
                    <span>Buyer Procurement</span>
                  </div>
                  {role === 'buyer' && <CheckCircle2 className="w-3.5 h-3.5 text-amber-600" />}
                </button>
                <button
                  onClick={() => { setRole('admin'); setCurrentScreen('admin_dashboard'); setShowRoleMenu(false); }}
                  className={`w-full px-3 py-2.5 text-left flex items-center justify-between hover:bg-[#f7f8f3] ${role === 'admin' ? 'font-bold text-purple-600 bg-purple-50' : 'text-gray-700'}`}
                >
                  <div className="flex items-center gap-2">
                    <Shield className="w-3.5 h-3.5 text-purple-600" />
                    <span>APMC Supervisor</span>
                  </div>
                  {role === 'admin' && <CheckCircle2 className="w-3.5 h-3.5 text-purple-600" />}
                </button>
              </div>
            )}
          </div>

          {/* User Avatar */}
          <button
            onClick={() => setCurrentScreen('profile')}
            className="w-9 h-9 rounded-full border-2 border-[#d7e3bb] overflow-hidden bg-gray-100 shadow-xs hover:opacity-90 transition cursor-pointer"
            title="My Profile & Avatar"
          >
            {userAvatar ? (
              <img src={userAvatar} alt="User Avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            ) : (
              <div className="w-full h-full bg-[#036c42] text-white font-bold text-xs flex items-center justify-center">
                {userName ? userName.charAt(0).toUpperCase() : 'U'}
              </div>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
