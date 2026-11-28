export type UserRole = 'farmer' | 'buyer' | 'operator' | 'admin';

export type Language = 'en' | 'hi' | 'mr';

export type ScreenId =
  | 'dashboard'
  | 'buyer_dashboard'
  | 'marketplace'
  | 'my_listings'
  | 'add_crop'
  | 'market_prices'
  | 'find_buyers'
  | 'cooperative_pool'
  | 'offers'
  | 'orders'
  | 'search_crops'
  | 'messages'
  | 'notifications'
  | 'analytics'
  | 'profile'
  | 'admin_dashboard'
  | 'auth';

export type QualityGrade = 'Grade A' | 'Grade B' | 'Grade C';

export type CropCategory = 'Tomato' | 'Onion' | 'Wheat' | 'Rice' | 'Grapes' | 'Pomegranate' | 'Chilli' | 'Soybean' | 'Garlic';

export interface CropListing {
  id: string;
  cropType: CropCategory;
  title: string;
  variety: string;
  quantity: number;
  unit: 'kg' | 'Quintal' | 'Ton';
  grade: QualityGrade;
  pricePerKg: number;
  marketBenchmarkPrice: number;
  harvestDate: string;
  location: string;
  district?: string;
  state: string;
  images: string[];
  organic: boolean;
  pesticideFree: boolean;
  noChemicalFertilizers: boolean;
  moisturePercentage?: number;
  apmcMandi?: string;
  description: string;
  farmerName: string;
  farmerRating: number;
  farmerPhone?: string;
  status: 'verified' | 'pending' | 'sold' | 'draft';
  createdAt: string;
}

export interface BuyerProfile {
  id: string;
  companyName: string;
  category: string;
  experienceYears: number;
  location: string;
  distanceKm: number;
  rating: number;
  reviewsCount: number;
  verified: boolean;
  seekingCrops: string[];
  avatar: string;
  description: string;
  phone: string;
  gstin?: string;
  escrowBalance?: number;
}

export interface Offer {
  id: string;
  listingId: string;
  cropTitle: string;
  farmerName: string;
  farmerId: string;
  buyerName: string;
  buyerId: string;
  quantity: number;
  unit: string;
  grade: QualityGrade;
  offerPricePerKg: number;
  totalPrice: number;
  deliveryPreference: 'Pickup from farm' | 'Delivery by farmer' | 'Third-party logistics';
  deliveryDate: string;
  storageRequirements: string[];
  inspectionType: 'Sample inspection before payment' | 'Full inspection on delivery' | 'No inspection needed';
  notes?: string;
  status: 'pending' | 'accepted' | 'countered' | 'rejected';
  counterPrice?: number;
  validUntil: string;
  createdAt: string;
}

export interface TradeOrder {
  id: string;
  orderNumber: string;
  offerId: string;
  listingId: string;
  cropTitle: string;
  cropType: CropCategory;
  farmerName: string;
  farmerPhone: string;
  buyerName: string;
  buyerPhone: string;
  quantity: number;
  unit: string;
  pricePerKg: number;
  totalAmount: number;
  apmcCessFee?: number;
  escrowStatus: 'Escrow Deposited' | 'Dispatched' | 'Quality Inspected' | 'Payment Received' | 'Payment Released to Farmer' | 'Disputed';
  pickupDate: string;
  pickupLocation: string;
  apmcHub: string;
  paymentId?: string;
  providerPaymentId?: string;
  paidAt?: string;
  createdAt: string;
  gatePassQr: string;
}

export interface PaymentReceipt {
  id: string;
  orderId: string;
  orderNumber: string;
  buyerName: string;
  farmerName: string;
  cropTitle: string;
  quantity: number;
  unit: string;
  pricePerKg: number;
  cropAmount: number;
  apmcCessFee: number;
  totalAmountPaid: number;
  currency: string;
  paymentProvider: string;
  providerPaymentId: string;
  providerOrderId: string;
  paymentStatus: 'PAID' | 'PENDING' | 'FAILED' | 'REFUNDED';
  paidAt: string;
  apmcHub: string;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderRole: 'farmer' | 'buyer';
  text: string;
  timestamp: string;
  isOfferCard?: boolean;
  offerData?: {
    offerId: string;
    cropTitle: string;
    quantity: number;
    unit: string;
    pricePerKg: number;
    totalAmount: number;
    delivery: string;
    validUntil: string;
    status: 'pending' | 'accepted' | 'countered' | 'rejected';
  };
  isSentByMe: boolean;
}

export interface NotificationItem {
  id: string;
  type: 'offer' | 'message' | 'price_alert' | 'system' | 'order';
  title: string;
  subtitle: string;
  timestamp: string;
  read: boolean;
  actionScreen?: ScreenId;
  metadata?: any;
}

export interface AdminTransaction {
  id: string;
  farmerName: string;
  buyerName: string;
  crop: string;
  quantity: string;
  amount: number;
  date: string;
  status: 'Verified' | 'Pending' | 'Flagged';
}

export interface MarketPricePoint {
  date: string;
  onions: number;
  tomatoes: number;
  wheat: number;
  chilli: number;
  grapes?: number;
  rice?: number;
}

export interface FarmerProfileData {
  name: string;
  location: string;
  landArea: string;
  experience: string;
  about: string;
  avatarUrl: string;
  phone?: string;
}
