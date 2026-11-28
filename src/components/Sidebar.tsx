import React from 'react';
import {
  LayoutDashboard,
  Store,
  MessageSquare,
  BarChart2,
  User,
  Plus,
  TrendingUp,
  Users,
  ShieldCheck,
  Package,
  HandCoins,
  FileText
} from 'lucide-react';
import { ScreenId, UserRole } from '../types';
import { Language, TRANSLATIONS } from '../utils/translations';

interface SidebarProps {
  currentScreen: ScreenId;
  setCurrentScreen: (screen: ScreenId) => void;
  role: UserRole;
  language: Language;
  unreadCount?: number;
  unreadNotificationsCount?: number;
  pendingOffersCount?: number;
  onPostListingClick?: () => void;
  userAvatar?: string;
  userName?: string;
  onOpenAvatarModal?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentScreen,
  setCurrentScreen,
  role,
  language,
  unreadCount,
  unreadNotificationsCount,
  pendingOffersCount = 2,
  onPostListingClick,
  userAvatar,
  userName = '',
  onOpenAvatarModal,
}) => {
  const activeUnreadCount = unreadCount ?? unreadNotificationsCount ?? 0;
  const handlePostListing = onPostListingClick || (() => setCurrentScreen('add_crop'));
  const t = TRANSLATIONS[language];

  // Role-specific nav configurations
  const getNavItems = () => {
    if (role === 'buyer') {
      return [
        {
          id: 'buyer_dashboard' as ScreenId,
          label: t.dashboard,
          icon: LayoutDashboard,
        },
        {
          id: 'marketplace' as ScreenId,
          label: t.marketplace,
          icon: Store,
        },
        {
          id: 'offers' as ScreenId,
          label: t.offers || 'My Bids & Offers',
          icon: HandCoins,
          badge: pendingOffersCount > 0 ? pendingOffersCount : undefined,
        },
        {
          id: 'orders' as ScreenId,
          label: t.orders || 'Orders & Escrow',
          icon: Package,
        },
        {
          id: 'market_prices' as ScreenId,
          label: t.marketPrices || 'Market Prices',
          icon: TrendingUp,
        },
        {
          id: 'messages' as ScreenId,
          label: t.messages,
          icon: MessageSquare,
          badge: activeUnreadCount > 0 ? activeUnreadCount : undefined,
        },
        {
          id: 'profile' as ScreenId,
          label: t.profile,
          icon: User,
        },
      ];
    }

    if (role === 'admin' || role === 'operator') {
      return [
        {
          id: 'admin_dashboard' as ScreenId,
          label: 'Supervisor Console',
          icon: ShieldCheck,
        },
        {
          id: 'marketplace' as ScreenId,
          label: 'Listing Verification',
          icon: Store,
        },
        {
          id: 'orders' as ScreenId,
          label: 'Escrow & Orders',
          icon: Package,
        },
        {
          id: 'market_prices' as ScreenId,
          label: 'Mandi Surveillance',
          icon: TrendingUp,
        },
        {
          id: 'analytics' as ScreenId,
          label: 'Mandi Reports',
          icon: BarChart2,
        },
      ];
    }

    // Default Farmer Navigation
    return [
      {
        id: 'dashboard' as ScreenId,
        label: t.dashboard,
        icon: LayoutDashboard,
      },
      {
        id: 'marketplace' as ScreenId,
        label: t.marketplace,
        icon: Store,
      },
      {
        id: 'my_listings' as ScreenId,
        label: t.myListings || 'My Listings',
        icon: FileText,
      },
      {
        id: 'offers' as ScreenId,
        label: t.offers || 'Offers & Deals',
        icon: HandCoins,
        badge: pendingOffersCount > 0 ? pendingOffersCount : undefined,
      },
      {
        id: 'orders' as ScreenId,
        label: t.orders || 'Orders & Escrow',
        icon: Package,
      },
      {
        id: 'market_prices' as ScreenId,
        label: t.marketPrices || 'Market Prices',
        icon: TrendingUp,
      },
      {
        id: 'find_buyers' as ScreenId,
        label: t.findBuyers,
        icon: Users,
      },
      {
        id: 'cooperative_pool' as ScreenId,
        label: language === 'hi' ? 'सहकारी समूह (FPO)' : language === 'mr' ? 'सहकारी गट (FPO)' : 'Cooperative Pools',
        icon: Users,
      },
      {
        id: 'messages' as ScreenId,
        label: t.messages,
        icon: MessageSquare,
        badge: activeUnreadCount > 0 ? activeUnreadCount : undefined,
      },
      {
        id: 'analytics' as ScreenId,
        label: t.analytics,
        icon: BarChart2,
      },
      {
        id: 'profile' as ScreenId,
        label: t.profile,
        icon: User,
      },
    ];
  };

  const visibleNav = getNavItems();

  return (
    <aside className="w-[252px] bg-white border border-[#e4e8dd] flex flex-col justify-between min-h-[620px] h-[calc(100vh-7rem)] sticky top-6 px-4 py-5 shrink-0 select-none shadow-[0_8px_28px_rgba(16,43,34,0.045)] overflow-y-auto rounded-2xl">
      <div>
        {/* Logo */}
        <div 
          onClick={() => setCurrentScreen(role === 'buyer' ? 'buyer_dashboard' : role === 'admin' ? 'admin_dashboard' : 'dashboard')}
          className="flex items-center gap-3 px-2 mb-6 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-[#173c2f] border border-[#315b45] flex items-center justify-center text-xl shadow-sm group-hover:scale-[1.03] transition">
            🌱
          </div>
          <div>
            <h1 className="text-[19px] font-bold text-[#173c2f] tracking-tight leading-none">
              MCP Hub
            </h1>
            <p className="text-[12px] text-[#64748b] font-medium mt-0.5 capitalize">
              {role === 'operator' ? 'APMC Operator' : role === 'admin' ? 'Supervisor Panel' : role === 'buyer' ? 'Institutional Buyer' : 'Maharashtra Farmer'}
            </p>
          </div>
        </div>

        {/* Navigation List */}
        <nav className="space-y-1.5">
          {visibleNav.map((item) => {
            const isActive = currentScreen === item.id;
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                onClick={() => setCurrentScreen(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-[13px] font-semibold transition-all relative group cursor-pointer ${
                  isActive
                    ? 'bg-[#edf3e1] text-[#244b33] shadow-[inset_0_0_0_1px_rgba(151,177,98,0.18)]'
                    : 'text-[#58665c] hover:bg-[#f7f8f3] hover:text-[#173c2f]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-[17px] h-[17px] transition-colors ${isActive ? 'text-[#315b2d]' : 'text-[#829084] group-hover:text-[#315b2d]'}`} />
                  <span className="truncate">{item.label}</span>
                </div>

                {/* Badge if any */}
                {item.badge && (
                  <span className="w-5 h-5 rounded-full bg-[#bd9145] text-white text-[11px] font-bold flex items-center justify-center shadow-xs shrink-0">
                    {item.badge}
                  </span>
                )}

                {/* Active right green indicator pill */}
                {isActive && (
                  <div className="absolute right-0 top-2 bottom-2 w-1 bg-[#87a943] rounded-l-full"></div>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom CTA Button */}
      <div className="pt-4 border-t border-[#edf0e8] mt-4">
        {/* User Mini Profile & Avatar Card */}
        <div 
          onClick={() => setCurrentScreen('profile')}
          className="bg-[#f7f8f3] hover:bg-[#f1f5e7] border border-[#e4e8dd] rounded-xl p-2.5 mb-3 flex items-center gap-2.5 cursor-pointer transition group"
          title="Manage Profile & Avatar"
        >
          <div className="relative w-9 h-9 rounded-full overflow-hidden shrink-0 border border-[#d5e0bb] bg-[#edf3e1] flex items-center justify-center">
            {userAvatar ? (
              <img src={userAvatar} alt="Avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            ) : (
              <div className="w-full h-full bg-[#315b2d] text-white font-bold text-xs flex items-center justify-center">
                {userName ? userName.charAt(0).toUpperCase() : 'F'}
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-bold text-[#24352a] truncate group-hover:text-[#315b2d]">{userName}</div>
            <div className="text-[10px] text-gray-500 truncate">Nashik, MH • Verified</div>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (onOpenAvatarModal) onOpenAvatarModal();
            }}
            className="p-1 rounded-lg hover:bg-white text-gray-400 hover:text-[#036c42] transition"
            title="Edit Avatar"
          >
            ✏️
          </button>
        </div>

        {role === 'buyer' ? (
          <button
            onClick={() => setCurrentScreen('marketplace')}
            className="w-full bg-[#173c2f] hover:bg-[#20533d] active:bg-[#102b22] text-white font-semibold py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 shadow-sm hover:shadow-md transition-all duration-150 cursor-pointer text-sm"
          >
            <Store className="w-4 h-4" />
            <span>Browse Crops</span>
          </button>
        ) : role === 'admin' ? (
          <button
            onClick={() => setCurrentScreen('admin_dashboard')}
            className="w-full bg-[#051d30] hover:bg-[#0f2d48] text-white font-semibold py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 shadow-sm transition cursor-pointer text-sm"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Audit Queue</span>
          </button>
        ) : (
          <button
            onClick={handlePostListing}
            className="w-full bg-[#173c2f] hover:bg-[#20533d] active:bg-[#102b22] text-white font-semibold py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 shadow-sm hover:shadow-md transition-all duration-150 cursor-pointer text-sm"
          >
            <Plus className="w-4 h-4" />
            <span>{t.postListing}</span>
          </button>
        )}
      </div>
    </aside>
  );
};
