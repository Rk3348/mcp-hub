import React, { useState, useRef, useEffect } from 'react';
import {
  ArrowLeft,
  Star,
  CheckCircle,
  MapPin,
  Pencil,
  Phone,
  Calendar,
  Layers,
  Award,
  MessageSquare,
  ShoppingBag,
  X,
  Share2,
  Camera,
  Upload,
  Trash2,
  User,
  Check,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { CropListing, ScreenId, FarmerProfileData } from '../../types';

interface FarmerProfileProps {
  crops: CropListing[];
  setCurrentScreen: (screen: ScreenId) => void;
  onOpenSendOffer?: (crop: CropListing) => void;
  userAvatar?: string;
  farmerProfile?: FarmerProfileData;
  onUpdateProfile?: (data: FarmerProfileData) => void | Promise<void>;
}

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=300&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80',
];

const DEFAULT_AVATAR = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80';

export const FarmerProfile: React.FC<FarmerProfileProps> = ({
  crops,
  setCurrentScreen,
  onOpenSendOffer,
  userAvatar,
  farmerProfile,
  onUpdateProfile,
}) => {
  const [copied, setCopied] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Profile data states
  const [name, setName] = useState(farmerProfile?.name || '');
  const [location, setLocation] = useState(farmerProfile?.location || 'Nashik, Maharashtra');
  const [landArea, setLandArea] = useState(farmerProfile?.landArea || '4 Acres');
  const [experience, setExperience] = useState(farmerProfile?.experience || '15 Yrs experience');
  const [about, setAbout] = useState(
    farmerProfile?.about ||
      'I grow premium quality tomatoes, onions, and wheat using modern drip irrigation and soil testing. Open to bulk contracts, food processing orders, and certified organic distribution.'
  );

  // Edit Modal internal form states
  const [editName, setEditName] = useState(name);
  const [editLocation, setEditLocation] = useState(location);
  const [editLandArea, setEditLandArea] = useState(landArea);
  const [editExperience, setEditExperience] = useState(experience);
  const [editAbout, setEditAbout] = useState(about);
  const [pendingAvatarUrl, setPendingAvatarUrl] = useState<string>(userAvatar || DEFAULT_AVATAR);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showPresets, setShowPresets] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!farmerProfile) return;
    setName(farmerProfile.name);
    setLocation(farmerProfile.location);
    setLandArea(farmerProfile.landArea);
    setExperience(farmerProfile.experience);
    setAbout(farmerProfile.about);
  }, [farmerProfile]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleCopyLink = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const openEditModal = () => {
    setEditName(name);
    setEditLocation(location);
    setEditLandArea(landArea);
    setEditExperience(experience);
    setEditAbout(about);
    setPendingAvatarUrl(userAvatar !== undefined ? userAvatar : DEFAULT_AVATAR);
    setAvatarError(null);
    setShowPresets(false);
    setIsEditModalOpen(true);
  };

  const handleFileSelection = (file: File) => {
    setAvatarError(null);

    // Validate mime-type and extension
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    const extension = file.name.split('.').pop()?.toLowerCase();
    const isValidType = allowedTypes.includes(file.type) || ['jpg', 'jpeg', 'png', 'webp'].includes(extension || '');

    if (!isValidType) {
      setAvatarError('Invalid file format. Please select a JPG, JPEG, PNG, or WebP image.');
      return;
    }

    // Validate size (limit 5MB)
    const MAX_SIZE = 5 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      setAvatarError('File exceeds 5MB limit. Please upload an image under 5MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      if (typeof event.target?.result === 'string') {
        setPendingAvatarUrl(event.target.result);
      }
    };
    reader.onerror = () => {
      setAvatarError('Failed to read image file. Please try another file.');
    };
    reader.readAsDataURL(file);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelection(file);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelection(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handleRemovePhoto = () => {
    setPendingAvatarUrl('');
    setAvatarError(null);
  };

  const handleSaveProfile = async () => {
    if (!editName.trim()) {
      setAvatarError('Farmer name is required.');
      return;
    }

    setIsSaving(true);
    setAvatarError(null);

    try {
      const updatedData: FarmerProfileData = {
        name: editName.trim(),
        location: editLocation.trim(),
        landArea: editLandArea.trim(),
        experience: editExperience.trim(),
        about: editAbout.trim(),
        avatarUrl: pendingAvatarUrl,
      };

      await onUpdateProfile?.(updatedData);

      setName(updatedData.name);
      setLocation(updatedData.location);
      setLandArea(updatedData.landArea);
      setExperience(updatedData.experience);
      setAbout(updatedData.about);

      setIsEditModalOpen(false);
      showToast('Farmer profile and avatar updated successfully!');
    } catch (err) {
      setAvatarError(err instanceof Error ? err.message : 'Failed to save changes. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const currentActiveAvatar = userAvatar !== undefined ? userAvatar : DEFAULT_AVATAR;

  return (
    <div className="max-w-3xl mx-auto pb-16 space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#051d30] text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-emerald-500/30 animate-in fade-in slide-in-from-bottom-2">
          <div className="w-7 h-7 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <Check className="w-4 h-4" />
          </div>
          <span className="text-xs sm:text-sm font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Top Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setCurrentScreen('dashboard')}
          className="w-10 h-10 rounded-xl bg-white border border-[#e4e8dd] flex items-center justify-center text-[#24352a] hover:bg-[#f7f8f3] transition shadow-xs cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-bold text-[#1c2b23]">Farmer Profile</h1>
        <button
          onClick={handleCopyLink}
          className="p-2 rounded-xl bg-white border border-[#e4e8dd] text-[#526258] hover:bg-[#f7f8f3] cursor-pointer relative"
          title={copied ? 'Link Copied!' : 'Share Profile'}
        >
          {copied ? <CheckCircle className="w-4 h-4 text-[#036c42]" /> : <Share2 className="w-4 h-4" />}
        </button>
      </div>

      {/* Profile Cover & Avatar Card */}
      <div className="surface-card rounded-2xl overflow-hidden">
        {/* Cover Banner */}
        <div className="h-32 bg-[#173c2f] relative overflow-hidden">
          <div className="absolute -right-8 -top-20 w-64 h-64 rounded-full border border-white/10" />
          <div className="absolute -right-2 -top-14 w-48 h-48 rounded-full border border-[#c6df62]/20" />
          <button
            onClick={openEditModal}
            className="absolute top-3 right-3 bg-white/95 hover:bg-white text-xs font-bold text-[#244b33] px-3.5 py-2 rounded-xl shadow-md flex items-center gap-1.5 backdrop-blur-xs transition cursor-pointer hover:shadow-lg active:scale-95"
          >
            <Pencil className="w-3.5 h-3.5" />
            Edit Profile
          </button>
        </div>

        {/* Profile Content Body */}
        <div className="px-6 pb-6 pt-0 relative">
          {/* Avatar floating with change photo trigger */}
          <div className="flex items-end justify-between -mt-12 mb-4">
            <div className="relative group">
              <div className="w-24 h-24 rounded-2xl border-4 border-white shadow-lg overflow-hidden bg-[#edf3e1] relative flex items-center justify-center">
                {currentActiveAvatar ? (
                  <img
                    src={currentActiveAvatar}
                    alt={name}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-full h-full bg-[#036c42] text-white font-extrabold text-2xl flex items-center justify-center">
                    {name ? name.charAt(0).toUpperCase() : 'F'}
                  </div>
                )}
              </div>
              <button
                onClick={openEditModal}
                className="absolute inset-0 bg-black/50 hover:bg-black/60 text-white rounded-2xl flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition cursor-pointer text-[11px] font-bold"
                title="Change Photo"
              >
                <Camera className="w-5 h-5 mb-0.5" />
                <span>Edit Photo</span>
              </button>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentScreen('messages')}
                className="px-4 py-2 rounded-xl border border-[#e4e8dd] text-xs font-bold text-[#46564a] hover:bg-[#f7f8f3] flex items-center gap-1.5 cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5 text-[#006397]" />
                Message
              </button>
            </div>
          </div>

          {/* Name and badge */}
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-[#1c2b23]">{name}</h2>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#315b2d] bg-[#eef4df] px-2.5 py-0.5 rounded-full border border-[#dce8c3]">
                <CheckCircle className="w-3.5 h-3.5" />
                Verified Farmer
              </span>
            </div>
            <p className="text-xs text-[#64748b] flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#036c42]" />
              {location} • APMC Lasalgaon Registered
            </p>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-3 gap-3 my-5 pt-4 border-t border-gray-100">
            <div className="bg-[#f7f8f3] border border-[#edf0e8] p-3 rounded-xl text-center">
              <div className="flex items-center justify-center gap-1 text-lg font-bold text-[#051d30]">
                <Star className="w-4 h-4 fill-[#f59e0b] text-[#f59e0b]" />
                4.8
              </div>
              <div className="text-[11px] text-[#64748b] font-medium mt-0.5">Rating (150 reviews)</div>
            </div>

            <div className="bg-[#f7f8f3] border border-[#edf0e8] p-3 rounded-xl text-center">
              <div className="text-lg font-bold text-[#051d30]">150+</div>
              <div className="text-[11px] text-[#64748b] font-medium mt-0.5">Completed Deals</div>
            </div>

            <div className="bg-[#f7f8f3] border border-[#edf0e8] p-3 rounded-xl text-center">
              <div className="text-lg font-bold text-[#036c42]">₹8.5 Lakh</div>
              <div className="text-[11px] text-[#64748b] font-medium mt-0.5">Total Earnings</div>
            </div>
          </div>

          {/* Quick Info pills */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-5">
            <div className="bg-[#f7f8f3] text-[#526258] px-3 py-2 rounded-xl text-xs font-semibold text-center border border-[#e4e8dd]">
              📍 Nashik District
            </div>
            <div className="bg-[#f7f8f3] text-[#526258] px-3 py-2 rounded-xl text-xs font-semibold text-center border border-[#e4e8dd]">
              🌱 {landArea} Cultivated
            </div>
            <div className="bg-[#faf5e9] text-[#765b2c] px-3 py-2 rounded-xl text-xs font-semibold text-center border border-[#eadab8]">
              🏆 {experience}
            </div>
            <div className="bg-[#f7f8f3] text-[#526258] px-3 py-2 rounded-xl text-xs font-semibold text-center border border-[#e4e8dd]">
              📦 5 Regular Crops
            </div>
          </div>

          {/* About */}
          <div className="space-y-1.5 text-xs text-gray-700">
            <h3 className="font-bold uppercase tracking-wider text-gray-400 text-[11px]">About Farm Operations</h3>
            <p className="leading-relaxed bg-[#f7f8f3] p-3.5 rounded-xl border border-[#edf0e8]">
              {about}
            </p>
          </div>
        </div>
      </div>

      {/* Currently Selling Crops Section */}
      <div className="surface-card rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-[#051d30]">
            Currently Selling ({crops.length} Batches)
          </h3>
          <button
            onClick={() => setCurrentScreen('add_crop')}
            className="text-xs font-bold text-[#036c42] hover:underline cursor-pointer"
          >
            + Add New
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {crops.slice(0, 4).map((crop) => (
            <div
              key={crop.id}
              className="p-3.5 rounded-xl border border-gray-200 hover:border-[#036c42] transition bg-gray-50 flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <img
                  src={crop.images[0]}
                  alt={crop.title}
                  className="w-12 h-12 rounded-lg object-cover"
                  referrerPolicy="no-referrer"
                />
                <div>
                  <h4 className="text-xs font-bold text-[#051d30]">{crop.title}</h4>
                  <p className="text-[11px] text-gray-500">
                    {crop.quantity} {crop.unit} • {crop.grade}
                  </p>
                  <span className="text-xs font-bold text-[#036c42]">₹{crop.pricePerKg}/kg</span>
                </div>
              </div>

              <button
                onClick={() => {
                  if (onOpenSendOffer) onOpenSendOffer(crop);
                }}
                className="px-3 py-1.5 rounded-lg bg-[#fc8f34] text-white text-xs font-bold shadow-xs hover:bg-[#e67e22] cursor-pointer"
              >
                Send Offer
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Reviews Section */}
      <div className="bg-white border border-[#e2e8f0] rounded-2xl p-5 shadow-[0_2px_4px_rgba(52,73,94,0.06)] space-y-4">
        <h3 className="text-base font-bold text-[#051d30]">Buyer Feedback & Reviews</h3>

        <div className="space-y-3">
          <div className="p-3.5 rounded-xl bg-[#f8fafc] border border-gray-100 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#051d30]">Fresh Foods Pvt Ltd</span>
              <span className="text-[11px] text-gray-400">3 days ago</span>
            </div>
            <div className="flex items-center text-xs text-amber-500 font-bold">
              ⭐⭐⭐⭐⭐
            </div>
            <p className="text-xs text-[#475569]">
              Excellent quality tomato produce. Perfectly sorted and crates were ready at the farm gate on time. Will continue ongoing contracts.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-[#f8fafc] border border-gray-100 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#051d30]">Organic Retailers Coalition</span>
              <span className="text-[11px] text-gray-400">1 week ago</span>
            </div>
            <div className="flex items-center text-xs text-amber-500 font-bold">
              ⭐⭐⭐⭐☆
            </div>
            <p className="text-xs text-[#475569]">
              Very good Sharbati wheat quality and pesticide-free lab testing passed. Seamless APMC e-payment.
            </p>
          </div>
        </div>
      </div>

      {/* Fully-Functional Edit Profile Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#102b22]/45 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="surface-card rounded-3xl max-w-lg w-full p-5 sm:p-7 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 my-auto max-h-[92vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#eef4df] text-[#315b2d] flex items-center justify-center">
                  <Pencil className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#051d30]">Edit Profile Information</h3>
                  <p className="text-[11px] text-gray-500">Update your profile photo and farm details</p>
                </div>
              </div>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 flex items-center justify-center cursor-pointer transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Error Notification inside modal */}
            {avatarError && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-xl font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                <span>{avatarError}</span>
              </div>
            )}

            {/* Profile Picture Upload & Preview Section at TOP of form */}
            <div className="bg-[#f7f8f3] border border-[#e4e8dd] rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[#051d30] flex items-center gap-1.5 uppercase tracking-wide text-gray-600">
                  <Camera className="w-4 h-4 text-[#036c42]" />
                  Profile Picture
                </label>
                <span className="text-[11px] text-gray-400 font-medium">JPG, PNG, WebP (Max 5MB)</span>
              </div>

              {/* Photo Preview & Controls */}
              <div className="flex flex-col sm:flex-row items-center gap-4">
                {/* Current / Instant Preview with Camera Icon Badge */}
                <div className="relative shrink-0">
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="w-20 h-20 rounded-2xl border-2 border-[#87a943] shadow-sm overflow-hidden bg-white relative flex items-center justify-center cursor-pointer group"
                    title="Click to Change Photo"
                  >
                    {pendingAvatarUrl ? (
                      <img
                        src={pendingAvatarUrl}
                        alt="Profile Preview"
                        className="w-full h-full object-cover group-hover:scale-105 transition"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-full h-full bg-[#315b2d] text-white font-bold text-2xl flex items-center justify-center">
                        {editName ? editName.charAt(0).toUpperCase() : <User className="w-8 h-8" />}
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white">
                      <Camera className="w-5 h-5" />
                    </div>
                  </div>

                  {/* Small Camera/Edit Badge */}
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute -bottom-1.5 -right-1.5 bg-[#173c2f] hover:bg-[#20533d] text-white w-6 h-6 rounded-full flex items-center justify-center shadow-md cursor-pointer ring-2 ring-white transition"
                    title="Change Photo"
                  >
                    <Camera className="w-3 h-3" />
                  </button>
                </div>

                {/* Upload & Action Controls */}
                <div className="flex-1 w-full space-y-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                    onChange={handleFileInputChange}
                    className="hidden"
                  />

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-4 py-2 rounded-xl bg-[#173c2f] hover:bg-[#20533d] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs cursor-pointer transition active:scale-95"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      Change Photo
                    </button>

                    {pendingAvatarUrl ? (
                      <button
                        type="button"
                        onClick={handleRemovePhoto}
                        className="px-3.5 py-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove Photo
                      </button>
                    ) : (
                      <span className="text-[11px] text-gray-500 font-medium px-1">
                        No photo set (using default initial)
                      </span>
                    )}
                  </div>

                  {/* Drag and Drop helper */}
                  <div
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onClick={() => fileInputRef.current?.click()}
                    className="border border-dashed border-[#cbd4c8] hover:border-[#87a943] rounded-xl p-2 text-center cursor-pointer bg-white hover:bg-[#f2f5e9] transition"
                  >
                    <p className="text-[11px] text-gray-500">
                      Tap or drag image file here (Desktop, Android & iOS supported)
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Profile Information Inputs */}
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl outline-none focus:border-[#036c42] focus:ring-1 focus:ring-[#036c42] text-sm text-[#051d30] font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Location / Mandi District</label>
                <input
                  type="text"
                  value={editLocation}
                  onChange={(e) => setEditLocation(e.target.value)}
                  placeholder="e.g. Nashik, Maharashtra"
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl outline-none focus:border-[#036c42] focus:ring-1 focus:ring-[#036c42] text-sm text-[#051d30] font-medium"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Cultivated Land Area</label>
                  <input
                    type="text"
                    value={editLandArea}
                    onChange={(e) => setEditLandArea(e.target.value)}
                    placeholder="e.g. 4 Acres"
                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl outline-none focus:border-[#036c42] focus:ring-1 focus:ring-[#036c42] text-sm text-[#051d30] font-medium"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Farming Experience</label>
                  <input
                    type="text"
                    value={editExperience}
                    onChange={(e) => setEditExperience(e.target.value)}
                    placeholder="e.g. 15 Yrs experience"
                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl outline-none focus:border-[#036c42] focus:ring-1 focus:ring-[#036c42] text-sm text-[#051d30] font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">About Farm Operations & Quality Standards</label>
                <textarea
                  rows={3}
                  value={editAbout}
                  onChange={(e) => setEditAbout(e.target.value)}
                  placeholder="Describe your crop varieties, irrigation techniques, certifications, or supply capabilities..."
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl outline-none focus:border-[#036c42] focus:ring-1 focus:ring-[#036c42] text-xs text-[#051d30] font-medium resize-none"
                />
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setIsEditModalOpen(false)}
                className="px-4 py-2.5 rounded-xl border border-gray-300 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isSaving}
                onClick={handleSaveProfile}
                className="px-6 py-2.5 rounded-xl bg-[#173c2f] hover:bg-[#20533d] text-white text-xs font-bold shadow-sm hover:shadow-md transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Check className="w-4 h-4" />
                {isSaving ? 'Saving Changes...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
