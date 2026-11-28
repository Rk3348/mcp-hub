import React from 'react';
import { Smartphone, Monitor, Layout, Sparkles } from 'lucide-react';
import { ScreenId, UserRole } from '../types';

export type ViewportMode = 'fluid' | 'mobile' | 'desktop';

interface DevicePreviewFrameProps {
  viewportMode: ViewportMode;
  setViewportMode: (mode: ViewportMode) => void;
  currentScreen: ScreenId;
  setCurrentScreen: (screen: ScreenId) => void;
  role: UserRole;
  setRole: (role: UserRole) => void;
  showPresentationToolbar?: boolean;
  children: React.ReactNode;
}

export const DevicePreviewFrame: React.FC<DevicePreviewFrameProps> = ({
  viewportMode,
  setViewportMode,
  currentScreen,
  setCurrentScreen,
  role: _role,
  setRole: _setRole,
  showPresentationToolbar = false,
  children,
}) => {
  const screens: { id: ScreenId; label: string; number: number }[] = [
    { id: 'auth', label: '1. Login/Signup', number: 1 },
    { id: 'dashboard', label: '2. Farmer Dashboard', number: 2 },
    { id: 'add_crop', label: '3. Add Crop Listing', number: 3 },
    { id: 'market_prices', label: '4. Price Discovery', number: 4 },
    { id: 'find_buyers', label: '5. Find Buyers', number: 5 },
    { id: 'marketplace', label: '6. Search Crops', number: 6 },
    { id: 'messages', label: '8. Negotiations/Chat', number: 8 },
    { id: 'notifications', label: '9. Notifications', number: 9 },
    { id: 'admin_dashboard', label: '10. Admin Dashboard', number: 10 },
    { id: 'profile', label: '11. Farmer Profile', number: 11 },
    { id: 'analytics', label: '12. Farmer Analytics', number: 12 },
  ];

  return (
    <div className="min-h-screen bg-[#f6f7f1] flex flex-col font-['Inter',sans-serif]">
      {showPresentationToolbar && (
        <div className="bg-[#102b22] text-white px-4 py-2.5 flex flex-col sm:flex-row sm:flex-wrap items-center justify-between gap-2 sm:gap-3 text-xs z-50 border-b border-white/10 shadow-sm">
          {/* Left Branding */}
          <div className="flex items-center gap-2 shrink-0 self-start sm:self-auto">
            <span className="w-2 h-2 rounded-full bg-[#c6df62]"></span>
            <span className="font-bold text-white tracking-wide flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#ffdcc5]" />
              SIH26132 • MCP Hub Presentation Showcase
            </span>
          </div>

          {/* Center: Quick Screen Jump Navigator */}
          <div className="w-full min-w-0 flex items-center gap-1 overflow-x-auto py-1 no-scrollbar sm:w-auto sm:flex-1">
            {screens.map((s) => (
              <button
                key={s.id}
                onClick={() => setCurrentScreen(s.id)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap transition cursor-pointer ${
                  currentScreen === s.id
                    ? 'bg-[#c6df62] text-[#173c2f] shadow-xs'
                    : 'bg-white/8 text-gray-300 hover:bg-white/15'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          {/* Right: Device Viewport Toggle */}
          <div className="flex items-center gap-1 bg-white/10 p-1 rounded-lg self-end sm:self-auto shrink-0">
            <button
              onClick={() => setViewportMode('fluid')}
              className={`p-1.5 rounded-md transition flex items-center gap-1 text-[11px] font-semibold cursor-pointer ${
                viewportMode === 'fluid' ? 'bg-[#c6df62] text-[#173c2f]' : 'text-gray-300 hover:text-white'
              }`}
              title="Responsive Fluid Layout"
            >
              <Layout className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Fluid</span>
            </button>

            <button
              onClick={() => setViewportMode('mobile')}
              className={`p-1.5 rounded-md transition flex items-center gap-1 text-[11px] font-semibold cursor-pointer ${
                viewportMode === 'mobile' ? 'bg-[#c6df62] text-[#173c2f]' : 'text-gray-300 hover:text-white'
              }`}
              title="Mobile (375px) Spec Frame"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">375px Mobile</span>
            </button>

            <button
              onClick={() => setViewportMode('desktop')}
              className={`p-1.5 rounded-md transition flex items-center gap-1 text-[11px] font-semibold cursor-pointer ${
                viewportMode === 'desktop' ? 'bg-[#c6df62] text-[#173c2f]' : 'text-gray-300 hover:text-white'
              }`}
              title="Desktop (1440px) Spec Frame"
            >
              <Monitor className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">1440px Desktop</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Canvas Area */}
      <div className="flex-1 flex items-center justify-center p-0 sm:p-4 overflow-x-hidden">
        {viewportMode === 'mobile' ? (
          <div className="w-[375px] h-[812px] bg-white rounded-[40px] border-[10px] border-[#0f172a] shadow-2xl overflow-y-auto overflow-x-hidden relative flex flex-col my-4">
            {/* Phone Notch/Speaker */}
            <div className="w-32 h-5 bg-[#0f172a] rounded-b-xl mx-auto sticky top-0 z-50 flex items-center justify-center">
              <div className="w-10 h-1 bg-gray-700 rounded-full"></div>
            </div>
            <div className="flex-1 flex flex-col min-h-0">{children}</div>
          </div>
        ) : viewportMode === 'desktop' ? (
          <div className="w-full max-w-[1440px] min-h-[880px] bg-[#f6f7f1] rounded-2xl border border-[#dce2d7] shadow-2xl overflow-hidden flex flex-col my-4">
            <div className="bg-[#1e293b] px-4 py-2 flex items-center gap-2 text-xs text-gray-400 border-b border-gray-700">
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
              </div>
              <span className="ml-4 font-mono text-[11px] text-gray-300">
                https://agriconnect.gov.in/portal/dashboard
              </span>
            </div>
            <div className="flex-1 flex flex-col min-h-0 bg-[#f6f7f1]">{children}</div>
          </div>
        ) : (
          <div className="w-full min-h-full flex-1 flex flex-col bg-[#f6f7f1]">{children}</div>
        )}
      </div>
    </div>
  );
};
