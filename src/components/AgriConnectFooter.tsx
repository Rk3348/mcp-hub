import React from 'react';
import { ScreenId } from '../types';
import { Shield, Lock, ExternalLink, Phone, Mail, MapPin } from 'lucide-react';

interface AgriConnectFooterProps {
  setCurrentScreen: (screen: ScreenId) => void;
}

export const AgriConnectFooter: React.FC<AgriConnectFooterProps> = ({ setCurrentScreen }) => {
  return (
    <footer className="w-full bg-[#0B3D6B] text-white font-['Roboto',sans-serif] mt-16 border-t-4 border-[#FF9933]">
      {/* Return to top */}
      <div className="bg-[#082a4d] border-b border-blue-900 py-2 px-4 text-center">
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="text-xs font-bold text-gray-200 hover:text-white uppercase tracking-wider cursor-pointer"
        >
          ▲ Back to Top of Portal
        </button>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Col 1: Ministry Info */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-white text-[#0B3D6B] font-black flex items-center justify-center text-sm">
                🇮🇳
              </div>
              <span className="font-bold text-base tracking-tight">
                AgriConnect / e-NAM
              </span>
            </div>
            <p className="text-xs text-gray-300 leading-relaxed">
              Official Digital Portal of the Ministry of Agriculture & Farmers Welfare, Government of India. Bridging farmers and buyers through transparent APMC mandi price discovery.
            </p>
            <div className="text-xs text-[#FF9933] font-semibold">
              Digital India Initiative • Secure Escrow Platform
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#FF9933] border-b border-blue-900 pb-2 mb-3">
              Portal Services
            </h3>
            <ul className="space-y-2 text-xs text-gray-300">
              <li>
                <button onClick={() => setCurrentScreen('dashboard')} className="hover:underline cursor-pointer">
                  Farmer Registration & Dashboard
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentScreen('marketplace')} className="hover:underline cursor-pointer">
                  Mandi Crop Marketplace
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentScreen('market_prices')} className="hover:underline cursor-pointer">
                  AGMARKNET Price Discovery
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentScreen('orders')} className="hover:underline cursor-pointer">
                  Escrow & Digital Gate Passes
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentScreen('admin_dashboard')} className="hover:underline cursor-pointer">
                  Mandi Officer & Cess Audit
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Government Policies & Compliance */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#FF9933] border-b border-blue-900 pb-2 mb-3">
              Policies & Compliance
            </h3>
            <ul className="space-y-2 text-xs text-gray-300">
              <li><span className="hover:underline cursor-pointer">Site Map</span></li>
              <li><span className="hover:underline cursor-pointer">Terms of Use</span></li>
              <li><span className="hover:underline cursor-pointer">Privacy Policy</span></li>
              <li><span className="hover:underline cursor-pointer">Right to Information (RTI)</span></li>
              <li><span className="hover:underline cursor-pointer">Accessibility Statement</span></li>
              <li>
                <a href="https://agmarknet.gov.in" target="_blank" rel="noopener noreferrer" className="hover:underline flex items-center gap-1 text-orange-300">
                  <span>AGMARKNET National Portal</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </li>
            </ul>
          </div>

          {/* Col 4: Helpdesk & Visitors */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#FF9933] border-b border-blue-900 pb-2 mb-3">
              Kisan Helpdesk
            </h3>
            <div className="space-y-2 text-xs text-gray-300">
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#138808] shrink-0" />
                <span>Toll-Free Kisan Call Centre: 1800-180-1551</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#138808] shrink-0" />
                <span>support@agriconnect.gov.in</span>
              </div>
              <div className="pt-2 border-t border-blue-900 mt-2">
                <div className="text-[11px] text-gray-400">Visitors Count:</div>
                <div className="bg-black/40 text-emerald-400 font-mono font-bold px-2 py-1 rounded text-sm mt-1 inline-block">
                  👥 Total Visitors: 48,29,104
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Copyright & Last Updated */}
        <div className="mt-8 pt-6 border-t border-blue-900 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-gray-300">
          <div>
            Content owned and maintained by <strong>Ministry of Agriculture & Farmers Welfare, Government of India</strong>.
          </div>
          <div>
            Last Updated: <strong>29 August 2026</strong> | Visitor IP Secure
          </div>
        </div>
      </div>
    </footer>
  );
};
