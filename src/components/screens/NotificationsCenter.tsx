import React, { useState } from 'react';
import {
  ArrowLeft,
  Settings,
  Mail,
  MessageSquare,
  TrendingUp,
  TrendingDown,
  CheckCircle,
  X,
  Bell,
  Sliders,
} from 'lucide-react';
import { NotificationItem, ScreenId } from '../../types';

interface NotificationsCenterProps {
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  setCurrentScreen: (screen: ScreenId) => void;
}

export const NotificationsCenter: React.FC<NotificationsCenterProps> = ({
  notifications,
  onMarkAllRead,
  setCurrentScreen,
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'offer' | 'message' | 'price_alert' | 'system'>('all');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [preferences, setPreferences] = useState({
    push: true,
    offers: true,
    prices: true,
    messages: true,
    system: true,
  });

  const filteredNotifs = notifications.filter((n) => {
    if (activeTab === 'all') return true;
    return n.type === activeTab;
  });

  const getIcon = (type: NotificationItem['type']) => {
    switch (type) {
      case 'offer':
        return (
          <div className="w-10 h-10 rounded-full bg-[#ffedd5] flex items-center justify-center text-[#ea580c] shrink-0">
            <Mail className="w-5 h-5" />
          </div>
        );
      case 'message':
        return (
          <div className="w-10 h-10 rounded-full bg-[#edf4ff] flex items-center justify-center text-[#006397] shrink-0">
            <MessageSquare className="w-5 h-5" />
          </div>
        );
      case 'price_alert':
        return (
          <div className="w-10 h-10 rounded-full bg-[#eaf4ee] flex items-center justify-center text-[#036c42] shrink-0">
            <TrendingUp className="w-5 h-5" />
          </div>
        );
      case 'system':
        return (
          <div className="w-10 h-10 rounded-full bg-[#edf4ff] flex items-center justify-center text-[#006397] shrink-0">
            <CheckCircle className="w-5 h-5" />
          </div>
        );
      default:
        return (
          <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 shrink-0">
            <Bell className="w-5 h-5" />
          </div>
        );
    }
  };

  return (
    <div className="max-w-2xl mx-auto pb-16 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setCurrentScreen('dashboard')}
            className="w-10 h-10 rounded-full bg-white border border-[#e2e8f0] flex items-center justify-center text-[#051d30] hover:bg-gray-50 transition shadow-xs cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-xl lg:text-2xl font-bold text-[#051d30]">
              Notifications Center
            </h1>
            <p className="text-xs text-[#64748b]">
              Real-time APMC Mandi price triggers, buyer bids, and contract alerts
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onMarkAllRead}
            className="text-xs font-bold text-[#036c42] hover:underline cursor-pointer"
          >
            Mark all read
          </button>
          <button
            onClick={() => setIsSettingsOpen(true)}
            className="p-2 rounded-full hover:bg-gray-100 text-gray-600 transition cursor-pointer"
            title="Notification Preferences"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-gray-200 overflow-x-auto no-scrollbar">
        {[
          { id: 'all', label: 'All' },
          { id: 'offer', label: 'Offers' },
          { id: 'message', label: 'Messages' },
          { id: 'price_alert', label: 'Price Alerts' },
          { id: 'system', label: 'System' },
        ].map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`pb-3 px-3 text-xs font-bold whitespace-nowrap transition relative cursor-pointer ${
                isActive ? 'text-[#036c42]' : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              <span>{tab.label}</span>
              {isActive && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#036c42] rounded-full"></span>
              )}
            </button>
          );
        })}
      </div>

      {/* Notifications List */}
      <div className="space-y-3">
        {filteredNotifs.map((item) => (
          <div
            key={item.id}
            onClick={() => {
              if (item.actionScreen) setCurrentScreen(item.actionScreen);
            }}
            className={`bg-white border rounded-2xl p-4 shadow-[0_2px_4px_rgba(52,73,94,0.06)] hover:shadow-md transition cursor-pointer flex items-start gap-3.5 ${
              !item.read
                ? 'border-l-4 border-l-[#006397] border-y-[#e2e8f0] border-r-[#e2e8f0] bg-[#f8fafc]'
                : 'border-[#e2e8f0]'
            }`}
          >
            {getIcon(item.type)}

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-[#051d30] truncate">
                  {item.title}
                </h4>
                <span className="text-[11px] text-gray-400 font-medium whitespace-nowrap">
                  {item.timestamp}
                </span>
              </div>
              <p className="text-xs text-[#64748b] mt-0.5 line-clamp-2">
                {item.subtitle}
              </p>
            </div>
          </div>
        ))}

        {filteredNotifs.length === 0 && (
          <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center text-xs text-gray-500">
            No notifications in this category.
          </div>
        )}
      </div>

      {/* Notification Preferences Modal */}
      {isSettingsOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <Sliders className="w-5 h-5 text-[#036c42]" />
                <h3 className="text-base font-bold text-[#051d30]">Notification Preferences</h3>
              </div>
              <button
                onClick={() => setIsSettingsOpen(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <label className="flex items-center justify-between p-2.5 rounded-xl hover:bg-gray-50 cursor-pointer">
                <div>
                  <div className="font-bold text-gray-800">Push Notifications</div>
                  <div className="text-gray-500 text-[11px]">Instant alerts on your device</div>
                </div>
                <input
                  type="checkbox"
                  checked={preferences.push}
                  onChange={(e) => setPreferences({ ...preferences, push: e.target.checked })}
                  className="w-4 h-4 accent-[#036c42]"
                />
              </label>

              <label className="flex items-center justify-between p-2.5 rounded-xl hover:bg-gray-50 cursor-pointer">
                <div>
                  <div className="font-bold text-gray-800">Buyer Offer Alerts</div>
                  <div className="text-gray-500 text-[11px]">When an aggregator makes a bid</div>
                </div>
                <input
                  type="checkbox"
                  checked={preferences.offers}
                  onChange={(e) => setPreferences({ ...preferences, offers: e.target.checked })}
                  className="w-4 h-4 accent-[#036c42]"
                />
              </label>

              <label className="flex items-center justify-between p-2.5 rounded-xl hover:bg-gray-50 cursor-pointer">
                <div>
                  <div className="font-bold text-gray-800">APMC Mandi Price Alerts</div>
                  <div className="text-gray-500 text-[11px]">When market prices fluctuate &gt;3%</div>
                </div>
                <input
                  type="checkbox"
                  checked={preferences.prices}
                  onChange={(e) => setPreferences({ ...preferences, prices: e.target.checked })}
                  className="w-4 h-4 accent-[#036c42]"
                />
              </label>
            </div>

            <div className="flex justify-end pt-3">
              <button
                onClick={() => setIsSettingsOpen(false)}
                className="px-5 py-2 rounded-xl bg-[#036c42] text-white text-xs font-bold"
              >
                Save Preferences
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
