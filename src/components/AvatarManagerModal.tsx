import React, { useState } from 'react';
import { Camera, Upload, Check, X, User } from 'lucide-react';
import { api } from '../services/api';

interface AvatarManagerModalProps {
  currentAvatar?: string;
  userName: string;
  onClose: () => void;
  onAvatarUpdated: (newAvatarUrl: string) => void;
}

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=300&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80',
];

export const AvatarManagerModal: React.FC<AvatarManagerModalProps> = ({
  currentAvatar,
  userName,
  onClose,
  onAvatarUpdated,
}) => {
  const [selectedUrl, setSelectedUrl] = useState(currentAvatar || PRESET_AVATARS[0]);
  const [customUrlInput, setCustomUrlInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('Image size must be less than 5MB');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        setSelectedUrl(reader.result);
        setErrorMsg('');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      await api.updateProfile({ avatarUrl: selectedUrl });
      onAvatarUpdated(selectedUrl);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to update profile picture');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div className="bg-white border border-gray-200 rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-6 shadow-2xl animate-in zoom-in-95">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-[#036c42]/10 text-[#036c42] flex items-center justify-center font-bold">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[#051d30]">Manage Profile Picture</h3>
              <p className="text-xs text-gray-500">Update your avatar across AgriConnect</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-gray-100 text-gray-500 hover:bg-gray-200 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {errorMsg && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-xl font-medium">
            {errorMsg}
          </div>
        )}

        {/* Current Preview */}
        <div className="flex flex-col items-center justify-center space-y-2">
          <div className="w-24 h-24 rounded-full border-4 border-[#036c42]/30 overflow-hidden shadow-md bg-gray-100 relative">
            {selectedUrl ? (
              <img
                src={selectedUrl}
                alt={userName}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400">
                <User className="w-10 h-10" />
              </div>
            )}
          </div>
          <span className="text-xs font-bold text-gray-700">{userName}</span>
        </div>

        {/* Preset Avatars Selection */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-[#475569]">Choose from Preset Avatars</label>
          <div className="grid grid-cols-6 gap-2">
            {PRESET_AVATARS.map((url, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setSelectedUrl(url)}
                className={`w-12 h-12 rounded-full overflow-hidden border-2 transition cursor-pointer relative ${
                  selectedUrl === url ? 'border-[#036c42] ring-2 ring-[#036c42]/30 scale-105' : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <img src={url} alt={`Preset ${i}`} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                {selectedUrl === url && (
                  <div className="absolute inset-0 bg-[#036c42]/30 flex items-center justify-center text-white">
                    <Check className="w-4 h-4" />
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* File Upload Option */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-[#475569]">Upload from Device (Web / Mobile)</label>
          <label className="border-2 border-dashed border-gray-300 hover:border-[#036c42] rounded-2xl p-4 flex flex-col items-center justify-center cursor-pointer bg-gray-50 hover:bg-emerald-50/50 transition">
            <Upload className="w-5 h-5 text-[#036c42] mb-1" />
            <span className="text-xs font-bold text-gray-700">Click to upload photo</span>
            <span className="text-[10px] text-gray-400">PNG, JPG, WEBP up to 5MB</span>
            <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
          </label>
        </div>

        {/* Custom Image URL Option */}
        <div className="space-y-1">
          <label className="block text-xs font-bold text-[#475569]">Or Paste Image URL</label>
          <div className="flex gap-2">
            <input
              type="url"
              value={customUrlInput}
              onChange={(e) => setCustomUrlInput(e.target.value)}
              placeholder="https://example.com/avatar.jpg"
              className="flex-1 px-3 py-2 rounded-xl border border-gray-300 text-xs text-[#051d30] focus:border-[#036c42] outline-none"
            />
            <button
              type="button"
              onClick={() => {
                if (customUrlInput.trim()) {
                  setSelectedUrl(customUrlInput.trim());
                  setCustomUrlInput('');
                }
              }}
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer"
            >
              Apply
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-3 border border-gray-300 rounded-xl text-xs font-bold text-gray-700 hover:bg-gray-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isLoading}
            onClick={handleSave}
            className="flex-1 py-3 bg-[#036c42] hover:bg-[#025835] text-white rounded-xl text-xs font-bold shadow-md cursor-pointer transition flex items-center justify-center gap-1.5 disabled:opacity-60"
          >
            <Check className="w-4 h-4" />
            {isLoading ? 'Saving...' : 'Save Avatar'}
          </button>
        </div>
      </div>
    </div>
  );
};
