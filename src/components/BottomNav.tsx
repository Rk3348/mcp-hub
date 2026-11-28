import React from 'react';
import { Home, Store, PlusCircle, MessageSquare, User, TrendingUp } from 'lucide-react';
import { ScreenId } from '../types';
import { Language } from '../utils/translations';

interface BottomNavProps {
  currentScreen: ScreenId;
  setCurrentScreen: (screen: ScreenId) => void;
  unreadCount?: number;
  language: Language;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  currentScreen,
  setCurrentScreen,
  unreadCount = 0,
  language: _language,
}) => {
  const items = [
    { id: 'dashboard' as ScreenId, label: 'Home', icon: Home },
    { id: 'marketplace' as ScreenId, label: 'Market', icon: Store },
    { id: 'add_crop' as ScreenId, label: 'Post', icon: PlusCircle, isPrimary: true },
    { id: 'market_prices' as ScreenId, label: 'Prices', icon: TrendingUp },
    { id: 'messages' as ScreenId, label: 'Chat', icon: MessageSquare, badge: unreadCount },
    { id: 'profile' as ScreenId, label: 'Profile', icon: User },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-xl border-t border-[#e4e8dd] px-2 py-2 flex items-center justify-around shadow-[0_-8px_24px_rgba(16,43,34,0.08)] md:hidden">
      {items.map((item) => {
        const isActive = currentScreen === item.id;
        const Icon = item.icon;

        if (item.isPrimary) {
          return (
            <button
              key={item.id}
              onClick={() => setCurrentScreen(item.id)}
              className="flex flex-col items-center justify-center -mt-5"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#173c2f] text-[#d3e795] flex items-center justify-center shadow-md hover:bg-[#20533d] transition">
                <PlusCircle className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-semibold text-[#315b2d] mt-0.5">{item.label}</span>
            </button>
          );
        }

        return (
          <button
            key={item.id}
            onClick={() => setCurrentScreen(item.id)}
            className={`flex flex-col items-center justify-center py-1 px-2 relative min-w-[50px] transition-colors ${
              isActive ? 'text-[#315b2d] font-bold' : 'text-[#78857a] hover:text-[#173c2f]'
            }`}
          >
            <div className="relative">
              <Icon className="w-5 h-5" />
              {Boolean(item.badge && item.badge > 0) && (
                <span className="absolute -top-1 -right-2 w-4 h-4 rounded-full bg-[#fc8f34] text-white text-[9px] font-bold flex items-center justify-center">
                  {item.badge}
                </span>
              )}
            </div>
            <span className="text-[10px] mt-1">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
};
