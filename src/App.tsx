/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { UserRole, ScreenId, CropListing, Offer, NotificationItem, TradeOrder, FarmerProfileData } from './types';
import { Language } from './utils/translations';
import { getCropListingImage } from './utils/cropImages';
import { api } from './services/api';
import {
  INITIAL_CROPS,
  BUYER_PROFILES,
  INITIAL_OFFERS,
  INITIAL_ORDERS,
  INITIAL_NOTIFICATIONS,
} from './data/mockData';

// Layout Components
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { BottomNav } from './components/BottomNav';
import { DevicePreviewFrame, ViewportMode } from './components/DevicePreviewFrame';
import { PwaInstallPrompt } from './components/PwaInstallPrompt';

// Screen Components
import { AuthScreen } from './components/screens/AuthScreen';
import { FarmerDashboard } from './components/screens/FarmerDashboard';
import { BuyerDashboard } from './components/screens/BuyerDashboard';
import { MyListingsScreen } from './components/screens/MyListingsScreen';
import { OffersScreen } from './components/screens/OffersScreen';
import { OrdersEscrowScreen } from './components/screens/OrdersEscrowScreen';
import { AddCropListing } from './components/screens/AddCropListing';
import { MarketPriceDiscovery } from './components/screens/MarketPriceDiscovery';
import { FindBuyers } from './components/screens/FindBuyers';
import { BuyerSearchCrops } from './components/screens/BuyerSearchCrops';
import { SendOfferModal } from './components/screens/SendOfferModal';
import { NegotiationChat } from './components/screens/NegotiationChat';
import { NotificationsCenter } from './components/screens/NotificationsCenter';
import { AdminDashboard } from './components/screens/AdminDashboard';
import { FarmerProfile } from './components/screens/FarmerProfile';
import { FarmerAnalytics } from './components/screens/FarmerAnalytics';
import { CooperativePoolScreen } from './components/screens/CooperativePoolScreen';
import { AvatarManagerModal } from './components/AvatarManagerModal';

const DEFAULT_FARMER_AVATAR = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80';

export default function App() {
  const [showPresentationToolbar] = useState(
    () => new URLSearchParams(window.location.search).get('demo') === '1'
  );
  const [role, setRole] = useState<UserRole>('farmer');
  const [language, setLanguage] = useState<Language>('en');
  const [locationName, setLocationName] = useState<string>('Nashik, Maharashtra');
  const [currentScreen, setCurrentScreen] = useState<ScreenId>('dashboard');
  const [viewportMode, setViewportMode] = useState<ViewportMode>('fluid');

  // Stored farmer profile & avatar with persistence across login/logout/refresh
  const [userAvatar, setUserAvatar] = useState<string>(() => {
    const saved = localStorage.getItem('agriconnect_farmer_avatar');
    return saved !== null ? saved : DEFAULT_FARMER_AVATAR;
  });

  const [farmerProfile, setFarmerProfile] = useState<FarmerProfileData>(() => {
    try {
      const saved = localStorage.getItem('agriconnect_farmer_profile');
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return {
      name: '',
      location: 'Nashik, Maharashtra',
      landArea: '4 Acres',
      experience: '15 Yrs experience',
      about: 'I grow premium quality tomatoes, onions, and wheat using modern drip irrigation and soil testing. Open to bulk contracts, food processing orders, and certified organic distribution.',
      avatarUrl: DEFAULT_FARMER_AVATAR,
    };
  });

  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState<boolean>(false);
  const [authenticatedUserName, setAuthenticatedUserName] = useState('');
  const profileSyncVersion = useRef(0);

  useEffect(() => {
    if (!api.getToken()) return;

    let isMounted = true;
    const requestVersion = profileSyncVersion.current;
    api.getMe()
      .then(({ user }) => {
        if (
          !isMounted ||
          requestVersion !== profileSyncVersion.current ||
          typeof user?.fullName !== 'string'
        ) return;

        const fullName = user.fullName.trim();
        setAuthenticatedUserName(fullName);
        if (user.role === 'farmer' && fullName) {
          setFarmerProfile((prev) => {
            const next = { ...prev, name: fullName };
            localStorage.setItem('agriconnect_farmer_profile', JSON.stringify(next));
            return next;
          });
        }
      })
      .catch((err) => {
        console.warn('Unable to load authenticated user profile:', err);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Application Data States
  const [crops, setCrops] = useState<CropListing[]>(INITIAL_CROPS);
  const [buyers, _setBuyers] = useState(BUYER_PROFILES);
  const [offers, setOffers] = useState<Offer[]>(INITIAL_OFFERS);
  const [orders, setOrders] = useState<TradeOrder[]>(INITIAL_ORDERS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);

  // Profile and Avatar Update Handler (propagates everywhere)
  const handleUpdateFarmerProfile = async (updated: FarmerProfileData) => {
    // Capture the previous name before updating the profile so only this farmer's
    // listings are updated. No hardcoded farmer name is used.
    const previousFarmerName = farmerProfile.name;

    await api.updateProfile({
      fullName: updated.name,
      avatarUrl: updated.avatarUrl,
    });

    profileSyncVersion.current += 1;
    setFarmerProfile(updated);
    setAuthenticatedUserName(updated.name);

    if (updated.avatarUrl !== undefined) {
      setUserAvatar(updated.avatarUrl);
      localStorage.setItem('agriconnect_farmer_avatar', updated.avatarUrl);
    }

    localStorage.setItem('agriconnect_farmer_profile', JSON.stringify(updated));

    // Update only the current farmer's listings.
    setCrops((prev) =>
      prev.map((c) =>
        c.farmerName === previousFarmerName
          ? { ...c, farmerName: updated.name }
          : c
      )
    );

  };

  const handleUpdateUserAvatar = async (newAvatarUrl: string) => {
    setUserAvatar(newAvatarUrl);
    localStorage.setItem('agriconnect_farmer_avatar', newAvatarUrl);
    setFarmerProfile((prev) => {
      const next = { ...prev, avatarUrl: newAvatarUrl };
      localStorage.setItem('agriconnect_farmer_profile', JSON.stringify(next));
      return next;
    });

    try {
      await api.updateProfile({
        avatarUrl: newAvatarUrl,
      });
    } catch (err) {
      console.warn('Backend sync for avatar update:', err);
    }
  };

  // Initial Data Synchronization with Backend & PostgreSQL
  useEffect(() => {
    let isMounted = true;
    async function syncBackendData() {
      try {
        const [cropsRes, offersRes, ordersRes, notifsRes] = await Promise.allSettled([
          api.getCrops(),
          api.getOffers(),
          api.getOrders(),
          api.getNotifications(),
        ]);

        if (isMounted) {
          if (cropsRes.status === 'fulfilled' && cropsRes.value?.crops?.length > 0) {
            const backendCrops: CropListing[] = cropsRes.value.crops.map((c: any) => {
              const images: string[] = Array.isArray(c.images) ? c.images : [];
              const listingImage = getCropListingImage(c.cropType || c.title, images);
              return {
                id: c.id,
                cropType: c.cropType,
                title: c.title,
                variety: c.variety || 'Standard',
                quantity: Number(c.quantity),
                unit: c.unit || 'kg',
                grade: c.grade || 'Grade A',
                pricePerKg: Number(c.pricePerKg),
                marketBenchmarkPrice: Number(c.apmcMandiBenchmark || c.pricePerKg),
                harvestDate: c.harvestDate,
                location: c.location || `${c.district || 'Nashik'}, Maharashtra`,
                state: 'Maharashtra',
                images: images.length > 0 ? [listingImage, ...images.slice(1)] : [listingImage],
                organic: Boolean(c.organic),
                pesticideFree: true,
                noChemicalFertilizers: false,
                description: c.description || 'Verified farm produce',
                farmerName: c.farmerName || 'Farmer',
                farmerRating: 4.9,
                status: 'verified',
                createdAt: c.createdAt,
              };
            });
            setCrops(backendCrops);
          }

          if (offersRes.status === 'fulfilled' && offersRes.value?.offers?.length > 0) {
            const backendOffers: Offer[] = offersRes.value.offers.map((o: any) => ({
              id: o.id,
              listingId: o.listingId,
              cropTitle: o.cropTitle,
              farmerName: o.farmerName,
              farmerId: o.farmerId,
              buyerName: o.buyerName,
              buyerId: o.buyerId,
              quantity: Number(o.quantity),
              unit: o.unit || 'kg',
              grade: 'Grade A',
              offerPricePerKg: Number(o.offerPricePerKg),
              counterPrice: o.counterPrice ? Number(o.counterPrice) : undefined,
              totalPrice: Number(o.totalAmount || o.quantity * o.offerPricePerKg),
              deliveryPreference: o.deliveryPreference || 'Farm-Gate Pickup',
              deliveryDate: o.deliveryDate,
              storageRequirements: ['Covered storage'],
              inspectionType: 'Sample inspection before payment',
              notes: o.notes || '',
              status: o.status,
              validUntil: 'Sep 05, 2026',
              createdAt: o.createdAt,
            }));
            setOffers(backendOffers);
          }

          if (ordersRes.status === 'fulfilled' && ordersRes.value?.orders?.length > 0) {
            const backendOrders: TradeOrder[] = ordersRes.value.orders.map((ord: any) => ({
              id: ord.id,
              orderNumber: ord.orderNumber,
              offerId: ord.offerId,
              listingId: ord.listingId,
              cropTitle: ord.cropTitle,
              cropType: ord.cropType || 'Produce',
              farmerName: ord.farmerName,
              farmerPhone: ord.farmerPhone || '+91 98221 44556',
              buyerName: ord.buyerName,
              buyerPhone: ord.buyerPhone || '+91 98231 45678',
              quantity: Number(ord.quantity),
              unit: ord.unit || 'kg',
              pricePerKg: Number(ord.pricePerKg),
              totalAmount: Number(ord.totalAmount),
              escrowStatus: ord.escrowStatus || 'Escrow Deposited',
              pickupDate: ord.pickupDate,
              pickupLocation: ord.pickupLocation,
              apmcHub: ord.apmcHub || 'Nashik APMC Main Yard',
              createdAt: ord.createdAt,
              gatePassQr: ord.gatePassQr,
            }));
            setOrders(backendOrders);
          }

          if (notifsRes.status === 'fulfilled' && notifsRes.value?.notifications?.length > 0) {
            const backendNotifs: NotificationItem[] = notifsRes.value.notifications.map((n: any) => ({
              id: n.id,
              title: n.title,
              subtitle: n.subtitle || '',
              timestamp: 'Recent',
              type: n.type || 'system',
              read: Boolean(n.read),
              actionScreen: (n.actionScreen as ScreenId) || 'notifications',
            }));
            setNotifications(backendNotifs);
          }
        }
      } catch (err) {
        console.warn('Backend synchronization warning:', err);
      }
    }
    syncBackendData();
    return () => {
      isMounted = false;
    };
  }, []);

  // Active Modals
  const [activeOfferCrop, setActiveOfferCrop] = useState<CropListing | null>(null);

  // Handlers
  const handleAddCrop = async (newCrop: CropListing) => {
    setCrops((prev) => [newCrop, ...prev]);
    // Add notification
    const newNotif: NotificationItem = {
      id: `notif-${Date.now()}`,
      title: 'New Crop Listing Published',
      subtitle: `${newCrop.title} (${newCrop.quantity} ${newCrop.unit}) is now live on the marketplace.`,
      timestamp: 'Just now',
      type: 'system',
      read: false,
      actionScreen: 'my_listings',
    };
    setNotifications((prev) => [newNotif, ...prev]);

    try {
      await api.createCrop({
        title: newCrop.title,
        cropType: newCrop.cropType,
        variety: newCrop.variety,
        quantity: newCrop.quantity,
        unit: newCrop.unit,
        pricePerKg: newCrop.pricePerKg,
        grade: newCrop.grade,
        organic: newCrop.organic,
        harvestDate: newCrop.harvestDate,
        location: newCrop.location,
        district: newCrop.location.includes('Nashik') ? 'Nashik' : 'Pune',
        images: newCrop.images,
        description: newCrop.description,
      });
    } catch (err) {
      console.warn('Backend sync for crop listing:', err);
    }
  };

  const handleDeleteListing = async (cropId: string) => {
    setCrops((prev) => prev.filter((c) => c.id !== cropId));
    try {
      await api.deleteCrop(cropId);
    } catch (err) {
      console.warn('Backend sync for delete crop:', err);
    }
  };

  const handleOpenSendOffer = (crop: CropListing) => {
    setActiveOfferCrop(crop);
  };

  const handleSubmitOffer = async (newOffer: Offer) => {
    setOffers((prev) => [newOffer, ...prev]);

    // Create notification
    const newNotif: NotificationItem = {
      id: `notif-${Date.now()}`,
      title: `Offer Received: ${newOffer.cropTitle}`,
      subtitle: `${newOffer.buyerName} proposed ₹${newOffer.offerPricePerKg}/kg for ${newOffer.quantity} ${newOffer.unit}`,
      timestamp: 'Just now',
      type: 'offer',
      read: false,
      actionScreen: 'offers',
    };
    setNotifications((prev) => [newNotif, ...prev]);

    try {
      await api.createOffer({
        listingId: newOffer.listingId,
        offerPricePerKg: newOffer.offerPricePerKg,
        quantity: newOffer.quantity,
        deliveryDate: newOffer.deliveryDate,
        deliveryPreference: newOffer.deliveryPreference,
        notes: newOffer.notes,
      });
    } catch (err) {
      console.warn('Backend sync for offer submission:', err);
    }
  };

  const handleAcceptOffer = async (offerId: string) => {
    let acceptedOffer: Offer | undefined;
    setOffers((prev) =>
      prev.map((o) => {
        if (o.id === offerId) {
          acceptedOffer = { ...o, status: 'accepted' };
          return acceptedOffer;
        }
        return o;
      })
    );

    if (acceptedOffer) {
      const finalPrice = acceptedOffer.counterPrice || acceptedOffer.offerPricePerKg;
      const totalAmount = finalPrice * acceptedOffer.quantity;
      const orderNum = `ORD-MH-2026-${Math.floor(1000 + Math.random() * 9000)}`;

      const newOrder: TradeOrder = {
        id: `ord-${Date.now()}`,
        orderNumber: orderNum,
        offerId: acceptedOffer.id,
        listingId: acceptedOffer.listingId,
        cropTitle: acceptedOffer.cropTitle,
        cropType: 'Tomato',
        farmerName: acceptedOffer.farmerName,
        farmerPhone: '+91 98221 44556',
        buyerName: acceptedOffer.buyerName,
        buyerPhone: '+91 98231 45678',
        quantity: acceptedOffer.quantity,
        unit: acceptedOffer.unit,
        pricePerKg: finalPrice,
        totalAmount: totalAmount,
        escrowStatus: 'Escrow Deposited',
        pickupDate: acceptedOffer.deliveryDate,
        pickupLocation: acceptedOffer.deliveryPreference,
        apmcHub: 'Nashik APMC Main Yard',
        createdAt: new Date().toISOString(),
        gatePassQr: `MH-APMC-${orderNum}-QR`,
      };

      setOrders((prev) => [newOrder, ...prev]);

      const newNotif: NotificationItem = {
        id: `notif-${Date.now()}`,
        title: `Deal Confirmed: ${acceptedOffer.cropTitle}`,
        subtitle: `Buyer deposited ₹${totalAmount.toLocaleString()} to APMC Escrow. Gate pass generated.`,
        timestamp: 'Just now',
        type: 'order',
        read: false,
        actionScreen: 'orders',
      };
      setNotifications((prev) => [newNotif, ...prev]);

      try {
        await api.acceptOffer(offerId);
      } catch (err) {
        console.warn('Backend sync for accept offer:', err);
      }
    }
  };

  const handleRejectOffer = async (offerId: string) => {
    setOffers((prev) =>
      prev.map((o) => (o.id === offerId ? { ...o, status: 'rejected' } : o))
    );
    try {
      await api.rejectOffer(offerId);
    } catch (err) {
      console.warn('Backend sync for reject offer:', err);
    }
  };

  const handleCounterOffer = async (offerId: string, counterPrice: number, notes?: string) => {
    setOffers((prev) =>
      prev.map((o) =>
        o.id === offerId
          ? { ...o, status: 'countered', counterPrice, notes: notes || o.notes }
          : o
      )
    );

    const newNotif: NotificationItem = {
      id: `notif-${Date.now()}`,
      title: 'Counter Offer Dispatched',
      subtitle: `Proposed revised price of ₹${counterPrice}/kg to buyer.`,
      timestamp: 'Just now',
      type: 'offer',
      read: false,
      actionScreen: 'offers',
    };
    setNotifications((prev) => [newNotif, ...prev]);

    try {
      await api.counterOffer(offerId, counterPrice, notes);
    } catch (err) {
      console.warn('Backend sync for counter offer:', err);
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, newStatus: TradeOrder['escrowStatus']) => {
    setOrders((prev) =>
      prev.map((ord) => (ord.id === orderId ? { ...ord, escrowStatus: newStatus } : ord))
    );

    const newNotif: NotificationItem = {
      id: `notif-${Date.now()}`,
      title: `Order Milestone Updated: ${newStatus}`,
      subtitle: `Trade escrow verification progressed successfully.`,
      timestamp: 'Just now',
      type: 'order',
      read: false,
      actionScreen: 'orders',
    };
    setNotifications((prev) => [newNotif, ...prev]);

    try {
      await api.advanceEscrowMilestone(orderId);
    } catch (err) {
      console.warn('Backend sync for order milestone:', err);
    }
  };

  const handleMarkAllNotificationsRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    try {
      await api.markAllNotificationsRead();
    } catch (err) {
      console.warn('Backend sync for mark all read:', err);
    }
  };

  const handleLoginSuccess = (selectedRole: UserRole, fullName?: string) => {
    setRole(selectedRole);
    if (fullName?.trim()) {
      const savedName = fullName.trim();
      setAuthenticatedUserName(savedName);
      if (selectedRole === 'farmer') {
        const updatedProfile = { ...farmerProfile, name: savedName };
        setFarmerProfile(updatedProfile);
        localStorage.setItem('agriconnect_farmer_profile', JSON.stringify(updatedProfile));
      }
    }
    if (selectedRole === 'admin') {
      setCurrentScreen('admin_dashboard');
    } else if (selectedRole === 'buyer') {
      setCurrentScreen('buyer_dashboard');
    } else {
      setCurrentScreen('dashboard');
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;
  const pendingOffersCount = offers.filter((o) => o.status === 'pending' || o.status === 'countered').length;

  // Render Current Screen Content
  const renderScreenContent = () => {
    switch (currentScreen) {
      case 'auth':
        return <AuthScreen onLoginSuccess={handleLoginSuccess} />;

      case 'dashboard':
        return (
          <FarmerDashboard
            crops={crops}
            offers={offers}
            language={language}
            locationName={locationName}
            setCurrentScreen={setCurrentScreen}
            onOpenSendOffer={handleOpenSendOffer}
            userAvatar={userAvatar}
            farmerName={farmerProfile.name}
          />
        );

      case 'buyer_dashboard':
        return (
          <BuyerDashboard
            crops={crops}
            offers={offers}
            orders={orders}
            setCurrentScreen={setCurrentScreen}
            language={language}
            onOpenSendOffer={handleOpenSendOffer}
          />
        );

      case 'my_listings':
        return (
          <MyListingsScreen
            crops={crops}
            setCurrentScreen={setCurrentScreen}
            language={language}
            onDeleteListing={handleDeleteListing}
            userAvatar={userAvatar}
            farmerName={farmerProfile.name}
          />
        );

      case 'offers':
        return (
          <OffersScreen
            offers={offers}
            orders={orders}
            role={role}
            setCurrentScreen={setCurrentScreen}
            language={language}
            onAcceptOffer={handleAcceptOffer}
            onRejectOffer={handleRejectOffer}
            onCounterOffer={handleCounterOffer}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            userAvatar={userAvatar}
            farmerName={farmerProfile.name}
          />
        );

      case 'orders':
        return (
          <OrdersEscrowScreen
            orders={orders}
            role={role}
            setCurrentScreen={setCurrentScreen}
            language={language}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            userAvatar={userAvatar}
            farmerName={farmerProfile.name}
          />
        );

      case 'add_crop':
        return (
          <AddCropListing
            onAddCrop={handleAddCrop}
            setCurrentScreen={setCurrentScreen}
            language={language}
            locationName={locationName}
            farmerName={farmerProfile.name}
          />
        );

      case 'market_prices':
        return (
          <MarketPriceDiscovery
            locationName={locationName}
            currentLocation={locationName}
            setCurrentScreen={setCurrentScreen}
            language={language}
          />
        );

      case 'find_buyers':
        return (
          <FindBuyers
            setCurrentScreen={setCurrentScreen}
            language={language}
          />
        );

      case 'cooperative_pool':
        return <CooperativePoolScreen language={language} />;

      case 'marketplace':
        return (
          <BuyerSearchCrops
            crops={crops}
            setCurrentScreen={setCurrentScreen}
            language={language}
            onOpenSendOffer={handleOpenSendOffer}
            userAvatar={userAvatar}
            farmerName={farmerProfile.name}
          />
        );

      case 'messages':
        return (
          <NegotiationChat
            setCurrentScreen={setCurrentScreen}
            farmerName={`${farmerProfile.name} (Farmer)`}
            farmerLocation={farmerProfile.location}
            farmerAvatar={userAvatar}
          />
        );

      case 'notifications':
        return (
          <NotificationsCenter
            notifications={notifications}
            onMarkAllRead={handleMarkAllNotificationsRead}
            setCurrentScreen={setCurrentScreen}
          />
        );

      case 'admin_dashboard':
        return <AdminDashboard setCurrentScreen={setCurrentScreen} />;

      case 'profile':
        return (
          <FarmerProfile
            crops={crops}
            setCurrentScreen={setCurrentScreen}
            onOpenSendOffer={handleOpenSendOffer}
            userAvatar={userAvatar}
            farmerProfile={farmerProfile}
            onUpdateProfile={handleUpdateFarmerProfile}
            onOpenAvatarModal={() => setIsAvatarModalOpen(true)}
          />
        );

      case 'analytics':
        return <FarmerAnalytics setCurrentScreen={setCurrentScreen} />;

      default:
        return (
          <FarmerDashboard
            crops={crops}
            offers={offers}
            language={language}
            locationName={locationName}
            setCurrentScreen={setCurrentScreen}
            onOpenSendOffer={handleOpenSendOffer}
            userAvatar={userAvatar}
            farmerName={farmerProfile.name}
          />
        );
    }
  };

  // If on Auth screen, show auth directly in presentation frame
  if (currentScreen === 'auth') {
    return (
      <DevicePreviewFrame
        viewportMode={viewportMode}
        setViewportMode={setViewportMode}
        currentScreen={currentScreen}
        setCurrentScreen={setCurrentScreen}
        role={role}
        setRole={setRole}
        showPresentationToolbar={showPresentationToolbar}
      >
        <AuthScreen onLoginSuccess={handleLoginSuccess} />
      </DevicePreviewFrame>
    );
  }

  return (
    <DevicePreviewFrame
      viewportMode={viewportMode}
      setViewportMode={setViewportMode}
      currentScreen={currentScreen}
      setCurrentScreen={setCurrentScreen}
      role={role}
      setRole={setRole}
      showPresentationToolbar={showPresentationToolbar}
    >
      <div className="flex flex-col min-h-screen bg-[#f6f7f1]">
        {/* Universal Sticky Header */}
        <Header
          role={role}
          setRole={setRole}
          language={language}
          setLanguage={setLanguage}
          locationName={locationName}
          setLocationName={setLocationName}
          currentScreen={currentScreen}
          setCurrentScreen={setCurrentScreen}
          unreadCount={unreadCount}
          unreadNotificationsCount={unreadCount}
          onOpenNotifications={() => setCurrentScreen('notifications')}
          userAvatar={userAvatar}
          userName={role === 'farmer' ? farmerProfile.name : authenticatedUserName || farmerProfile.name}
        />

        {/* Main Body Layout (Sidebar on desktop + Main content area) */}
        <div className="flex-1 flex max-w-[1480px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 gap-6">
          {/* Sidebar for Desktop */}
          <div className="hidden lg:block shrink-0">
            <Sidebar
              currentScreen={currentScreen}
              setCurrentScreen={setCurrentScreen}
              role={role}
              language={language}
              unreadCount={unreadCount}
              unreadNotificationsCount={unreadCount}
              pendingOffersCount={pendingOffersCount}
              onPostListingClick={() => setCurrentScreen('add_crop')}
              userAvatar={userAvatar}
              userName={role === 'farmer' ? farmerProfile.name : authenticatedUserName || farmerProfile.name}
              onOpenAvatarModal={() => setIsAvatarModalOpen(true)}
            />
          </div>

          {/* Dynamic Screen Workspace */}
          <main key={currentScreen} className="page-enter flex-1 min-w-0">
            {renderScreenContent()}
          </main>
        </div>

        {/* Bottom Nav Bar for Mobile / Small Screens */}
        <BottomNav
          currentScreen={currentScreen}
          setCurrentScreen={setCurrentScreen}
          language={language}
          unreadCount={unreadCount}
        />

        {/* Offer Modal (Accessible from any screen when triggered) */}
        {activeOfferCrop && (
          <SendOfferModal
            crop={activeOfferCrop}
            onClose={() => setActiveOfferCrop(null)}
            onSubmitOffer={handleSubmitOffer}
          />
        )}

        {/* Avatar Manager Modal */}
        {isAvatarModalOpen && (
          <AvatarManagerModal
            currentAvatar={userAvatar}
            userName={role === 'farmer' ? farmerProfile.name : authenticatedUserName || farmerProfile.name}
            onClose={() => setIsAvatarModalOpen(false)}
            onAvatarUpdated={handleUpdateUserAvatar}
          />
        )}

        <PwaInstallPrompt />
      </div>
    </DevicePreviewFrame>
  );
}
