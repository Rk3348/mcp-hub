import bcrypt from 'bcryptjs';
import { getRealCropImage } from '../utils/cropImages';

export interface UserEntity {
  id: string;
  email: string;
  passwordHash: string;
  fullName: string;
  phone: string;
  role: 'farmer' | 'buyer' | 'admin';
  isVerified: boolean;
  avatarUrl?: string;
  preferredLanguage: string;
  createdAt: string;
}

export interface FarmerProfileEntity {
  id: string;
  userId: string;
  fullName: string;
  farmName: string;
  village: string;
  taluka: string;
  district: string;
  state: string;
  pinCode: string;
  totalAcreage: number;
  primaryCrops: string[];
  bankAccountNumber: string;
  bankIfsc: string;
  bankName: string;
  apmcPassbookNumber: string;
  trustScore: number;
  completedTradesCount: number;
  organicCertified: boolean;
  createdAt: string;
}

export interface BuyerProfileEntity {
  id: string;
  userId: string;
  companyName: string;
  businessType: string;
  apmcLicenseNumber: string;
  gstNumber: string;
  address: string;
  district: string;
  state: string;
  preferredCommodities: string[];
  escrowBalance: number;
  procurementRadiusKm: number;
  verificationStatus: string;
  rating: number;
  completedTradesCount: number;
  contactPerson: string;
  phone: string;
  createdAt: string;
}

export interface CropListingEntity {
  id: string;
  farmerId: string;
  farmerName: string;
  farmerPhone: string;
  title: string;
  cropType: string;
  variety: string;
  quantity: number;
  unit: string;
  pricePerKg: number;
  grade: 'Grade A' | 'Grade B' | 'Grade C';
  organic: boolean;
  harvestDate: string;
  shelfLifeDays: number;
  apmcMandiBenchmark: number;
  location: string;
  district: string;
  images: string[];
  description: string;
  isActive: boolean;
  viewsCount: number;
  createdAt: string;
}

export interface MarketPriceEntity {
  id: string;
  commodity: string;
  variety: string;
  mandiName: string;
  district: string;
  state: string;
  minPrice: number;
  maxPrice: number;
  modalPrice: number;
  minPriceQuintal?: number;
  maxPriceQuintal?: number;
  modalPriceQuintal?: number;
  gradeAPrice: number;
  gradeBPrice: number;
  gradeCPrice: number;
  trend: 'up' | 'down' | 'stable';
  changePercent: number;
  arrivalsTonnes: number;
  dataSource: string;
  isLiveSynced: boolean;
  dateRecorded: string;
  lastSyncedAt: string;
}

export interface OfferEntity {
  id: string;
  listingId: string;
  buyerId: string;
  buyerName: string;
  farmerId: string;
  farmerName: string;
  cropTitle: string;
  originalPricePerKg: number;
  offerPricePerKg: number;
  quantity: number;
  unit: string;
  totalAmount: number;
  deliveryDate: string;
  deliveryPreference: string;
  status: 'pending' | 'accepted' | 'rejected' | 'countered';
  counterPrice?: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderEntity {
  id: string;
  orderNumber: string;
  offerId: string;
  listingId: string;
  buyerId: string;
  buyerName: string;
  buyerPhone: string;
  farmerId: string;
  farmerName: string;
  farmerPhone: string;
  cropTitle: string;
  cropType: string;
  quantity: number;
  unit: string;
  pricePerKg: number;
  totalAmount: number;
  apmcCessFee: number;
  escrowStatus: 'Escrow Deposited' | 'Dispatched' | 'Quality Inspected' | 'Payment Received' | 'Payment Released to Farmer';
  pickupDate: string;
  pickupLocation: string;
  apmcHub: string;
  gatePassQr: string;
  paymentId?: string;
  providerPaymentId?: string;
  paidAt?: string;
  createdAt: string;
}

export interface PaymentEntity {
  id: string;
  orderId: string;
  buyerId: string;
  farmerId: string;
  amount: number;
  currency: string;
  paymentProvider: string;
  providerOrderId: string;
  providerPaymentId?: string;
  paymentStatus: 'PENDING' | 'PROCESSING' | 'PAID' | 'FAILED' | 'REFUNDED';
  paidAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface MessageEntity {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderRole: 'farmer' | 'buyer' | 'admin';
  receiverId: string;
  text: string;
  isOfferCard?: boolean;
  offerData?: any;
  isRead: boolean;
  createdAt: string;
}

export interface NotificationEntity {
  id: string;
  userId: string;
  title: string;
  subtitle: string;
  type: 'offer' | 'order' | 'price' | 'system' | 'message';
  read: boolean;
  actionScreen: string;
  createdAt: string;
}

// Initial In-Memory State
class DataStore {
  public users: UserEntity[] = [];
  public farmers: FarmerProfileEntity[] = [];
  public buyers: BuyerProfileEntity[] = [];
  public crops: CropListingEntity[] = [];
  public marketPrices: MarketPriceEntity[] = [];
  public offers: OfferEntity[] = [];
  public orders: OrderEntity[] = [];
  public payments: PaymentEntity[] = [];
  public messages: MessageEntity[] = [];
  public notifications: NotificationEntity[] = [];

  constructor() {
    this.seedInitialData();
  }

  private seedInitialData() {
    const passwordHash = bcrypt.hashSync('farmer123', 8);

    // Seed Users
    this.users = [
      {
        id: 'usr-farmer-1',
        email: 'sunil.pawar@agri.in',
        passwordHash,
        fullName: 'Sunil Pawar',
        phone: '+91 98221 44556',
        role: 'farmer',
        isVerified: true,
        preferredLanguage: 'en',
        createdAt: '2026-01-10T10:00:00Z',
      },
      {
        id: 'usr-buyer-1',
        email: 'procurement@maharashtrafresh.com',
        passwordHash,
        fullName: 'Rajesh Sharma',
        phone: '+91 98231 45678',
        role: 'buyer',
        isVerified: true,
        preferredLanguage: 'en',
        createdAt: '2026-01-12T11:00:00Z',
      },
      {
        id: 'usr-admin-1',
        email: 'admin@mcphub.gov.in',
        passwordHash,
        fullName: 'APMC Supervisor Anil Deshmukh',
        phone: '+91 98220 11223',
        role: 'admin',
        isVerified: true,
        preferredLanguage: 'en',
        createdAt: '2026-01-01T09:00:00Z',
      },
    ];

    // Seed Farmer Profiles
    this.farmers = [
      {
        id: 'frm-1',
        userId: 'usr-farmer-1',
        fullName: 'Sunil Pawar',
        farmName: 'Pawar Agro Farms',
        village: 'Dindori',
        taluka: 'Dindori',
        district: 'Nashik',
        state: 'Maharashtra',
        pinCode: '422202',
        totalAcreage: 12.5,
        primaryCrops: ['Grapes', 'Tomato', 'Onion', 'Wheat'],
        bankAccountNumber: 'XXXX-XXXX-4819',
        bankIfsc: 'SBIN0004128',
        bankName: 'State Bank of India, Dindori Branch',
        apmcPassbookNumber: 'NSK-APMC-F-8842',
        trustScore: 4.9,
        completedTradesCount: 38,
        organicCertified: true,
        createdAt: '2026-01-10T10:00:00Z',
      },
    ];

    // Seed Buyer Profiles
    this.buyers = [
      {
        id: 'byr-1',
        userId: 'usr-buyer-1',
        companyName: 'Maharashtra Agro Fresh Procurements',
        businessType: 'Institutional Wholesaler & Aggregator',
        apmcLicenseNumber: 'MH-APMC-NSK-TR-9941',
        gstNumber: '27AAAAA0000A1Z5',
        address: 'Sector 19, APMC Market Yard',
        district: 'Pune',
        state: 'Maharashtra',
        preferredCommodities: ['Tomato', 'Onion', 'Grapes', 'Rice', 'Pomegranate'],
        escrowBalance: 250000,
        procurementRadiusKm: 150,
        verificationStatus: 'verified',
        rating: 4.8,
        completedTradesCount: 142,
        contactPerson: 'Rajesh Sharma',
        phone: '+91 98231 45678',
        createdAt: '2026-01-12T11:00:00Z',
      },
      {
        id: 'byr-2',
        userId: 'usr-buyer-2',
        companyName: 'Sahyadri Farm FPO & Exports',
        businessType: 'Farmer Producer Company & Exporter',
        apmcLicenseNumber: 'MH-APMC-MUM-EX-2210',
        gstNumber: '27BBBBB1111B2Z6',
        address: 'Mohadi, Dindori Road',
        district: 'Nashik',
        state: 'Maharashtra',
        preferredCommodities: ['Grapes', 'Tomato', 'Pomegranate'],
        escrowBalance: 480000,
        procurementRadiusKm: 200,
        verificationStatus: 'verified',
        rating: 4.9,
        completedTradesCount: 310,
        contactPerson: 'Vilas Shinde',
        phone: '+91 98220 99887',
        createdAt: '2026-01-15T11:00:00Z',
      },
    ];

    // Seed Crop Listings
    this.crops = [
      {
        id: 'crop-1',
        farmerId: 'usr-farmer-1',
        farmerName: 'Sunil Pawar',
        farmerPhone: '+91 98221 44556',
        title: 'Fresh Red Hybrid F1 Tomatoes',
        cropType: 'Tomato',
        variety: 'Abhinav Hybrid F1',
        quantity: 2500,
        unit: 'kg',
        pricePerKg: 32,
        grade: 'Grade A',
        organic: false,
        harvestDate: '2026-08-27',
        shelfLifeDays: 8,
        apmcMandiBenchmark: 28,
        location: 'Dindori, Nashik',
        district: 'Nashik',
        images: [getRealCropImage('Tomato')],
        description: 'Freshly harvested, uniform sized, firm red table tomatoes with zero pest residue.',
        isActive: true,
        viewsCount: 142,
        createdAt: '2026-08-27T08:00:00Z',
      },
      {
        id: 'crop-2',
        farmerId: 'usr-farmer-1',
        farmerName: 'Sunil Pawar',
        farmerPhone: '+91 98221 44556',
        title: 'Nashik Red Onion (Lasalgaon Export Quality)',
        cropType: 'Onion',
        variety: 'Garwa Red',
        quantity: 5000,
        unit: 'kg',
        pricePerKg: 24,
        grade: 'Grade A',
        organic: false,
        harvestDate: '2026-08-25',
        shelfLifeDays: 60,
        apmcMandiBenchmark: 22,
        location: 'Lasalgaon, Nashik',
        district: 'Nashik',
        images: [getRealCropImage('Onion')],
        description: 'Well-cured, double-skin, 45mm+ diameter Nashik red onions ready for mandi dispatch.',
        isActive: true,
        viewsCount: 310,
        createdAt: '2026-08-25T09:00:00Z',
      },
      {
        id: 'crop-3',
        farmerId: 'usr-farmer-1',
        farmerName: 'Sunil Pawar',
        farmerPhone: '+91 98221 44556',
        title: 'Thompson Seedless Table Grapes',
        cropType: 'Grapes',
        variety: 'Thompson Seedless',
        quantity: 1800,
        unit: 'kg',
        pricePerKg: 85,
        grade: 'Grade A',
        organic: true,
        harvestDate: '2026-08-28',
        shelfLifeDays: 14,
        apmcMandiBenchmark: 78,
        location: 'Dindori, Nashik',
        district: 'Nashik',
        images: [getRealCropImage('Grapes')],
        description: 'Export-grade sweet Thompson seedless grapes, 18+ Brix sweetness, APEDA certified.',
        isActive: true,
        viewsCount: 520,
        createdAt: '2026-08-28T07:00:00Z',
      },
      {
        id: 'crop-4',
        farmerId: 'usr-farmer-1',
        farmerName: 'Sunil Pawar',
        farmerPhone: '+91 98221 44556',
        title: 'Pune Indrayani Fragrant Rice',
        cropType: 'Rice',
        variety: 'Indrayani Aromatic',
        quantity: 3000,
        unit: 'kg',
        pricePerKg: 58,
        grade: 'Grade A',
        organic: true,
        harvestDate: '2026-08-20',
        shelfLifeDays: 365,
        apmcMandiBenchmark: 54,
        location: 'Maval, Pune',
        district: 'Pune',
        images: [getRealCropImage('Rice')],
        description: 'Authentic Maval Indrayani aromatic rice, aged naturally, low moisture.',
        isActive: true,
        viewsCount: 220,
        createdAt: '2026-08-20T10:00:00Z',
      },
      {
        id: 'crop-5',
        farmerId: 'usr-farmer-1',
        farmerName: 'Sunil Pawar',
        farmerPhone: '+91 98221 44556',
        title: 'CO-86032 High Pol Sugarcane',
        cropType: 'Sugarcane',
        variety: 'CO-86032 High Sucrose',
        quantity: 25000,
        unit: 'kg',
        pricePerKg: 3.8,
        grade: 'Grade A',
        organic: false,
        harvestDate: '2026-08-28',
        shelfLifeDays: 5,
        apmcMandiBenchmark: 3.4,
        location: 'Baramati, Pune',
        district: 'Pune',
        images: [getRealCropImage('Sugarcane')],
        description: 'Freshly harvested sugar-rich cane stalks with high pol percentage (14.2%), ready for mill delivery.',
        isActive: true,
        viewsCount: 185,
        createdAt: '2026-08-28T06:00:00Z',
      },
      {
        id: 'crop-6',
        farmerId: 'usr-farmer-1',
        farmerName: 'Sunil Pawar',
        farmerPhone: '+91 98221 44556',
        title: 'BT Cotton Shankar-6 (Long Staple)',
        cropType: 'Cotton',
        variety: 'Shankar-6 Long Staple',
        quantity: 8000,
        unit: 'kg',
        pricePerKg: 72,
        grade: 'Grade A',
        organic: false,
        harvestDate: '2026-08-22',
        shelfLifeDays: 365,
        apmcMandiBenchmark: 68,
        location: 'Jalgaon, Maharashtra',
        district: 'Jalgaon',
        images: [getRealCropImage('Cotton')],
        description: 'Clean, roller-ginned BT cotton boles, low trash content (<3%), 29mm staple length.',
        isActive: true,
        viewsCount: 410,
        createdAt: '2026-08-22T08:00:00Z',
      },
      {
        id: 'crop-7',
        farmerId: 'usr-farmer-1',
        farmerName: 'Sunil Pawar',
        farmerPhone: '+91 98221 44556',
        title: 'Yellow Sweet Corn Maize',
        cropType: 'Maize',
        variety: 'Hybrid CP-818 Yellow',
        quantity: 12000,
        unit: 'kg',
        pricePerKg: 24,
        grade: 'Grade A',
        organic: false,
        harvestDate: '2026-08-26',
        shelfLifeDays: 90,
        apmcMandiBenchmark: 22,
        location: 'Sangamner, Ahmednagar',
        district: 'Ahmednagar',
        images: [getRealCropImage('Maize')],
        description: 'Dry yellow corn kernels, moisture content below 12%, ideal for poultry feed & starch mills.',
        isActive: true,
        viewsCount: 295,
        createdAt: '2026-08-26T09:30:00Z',
      },
    ];

    // Seed Market Prices (AGMARKNET Government Agricultural Market Data)
    this.marketPrices = [
      {
        id: 'mp-1',
        commodity: 'Tomato',
        variety: 'Hybrid F1 / Local',
        mandiName: 'Nashik APMC Main Yard',
        district: 'Nashik',
        state: 'Maharashtra',
        minPrice: 24,
        maxPrice: 38,
        modalPrice: 32,
        minPriceQuintal: 2400,
        maxPriceQuintal: 3800,
        modalPriceQuintal: 3200,
        gradeAPrice: 36,
        gradeBPrice: 32,
        gradeCPrice: 26,
        trend: 'up',
        changePercent: 6.2,
        arrivalsTonnes: 145,
        dataSource: 'AGMARKNET / data.gov.in (Govt of India)',
        isLiveSynced: true,
        dateRecorded: new Date().toISOString().split('T')[0],
        lastSyncedAt: new Date().toISOString(),
      },
      {
        id: 'mp-2',
        commodity: 'Onion',
        variety: 'Red Garwa / Pol',
        mandiName: 'Lasalgaon APMC (Asia’s Largest Onion Mandi)',
        district: 'Nashik',
        state: 'Maharashtra',
        minPrice: 18,
        maxPrice: 28,
        modalPrice: 24,
        minPriceQuintal: 1800,
        maxPriceQuintal: 2800,
        modalPriceQuintal: 2400,
        gradeAPrice: 27,
        gradeBPrice: 24,
        gradeCPrice: 19,
        trend: 'up',
        changePercent: 4.5,
        arrivalsTonnes: 520,
        dataSource: 'AGMARKNET / data.gov.in (Govt of India)',
        isLiveSynced: true,
        dateRecorded: new Date().toISOString().split('T')[0],
        lastSyncedAt: new Date().toISOString(),
      },
      {
        id: 'mp-3',
        commodity: 'Onion',
        variety: 'Red Onion',
        mandiName: 'Pimpalgaon Baswant APMC',
        district: 'Nashik',
        state: 'Maharashtra',
        minPrice: 19,
        maxPrice: 29,
        modalPrice: 25,
        minPriceQuintal: 1900,
        maxPriceQuintal: 2900,
        modalPriceQuintal: 2500,
        gradeAPrice: 28,
        gradeBPrice: 25,
        gradeCPrice: 20,
        trend: 'up',
        changePercent: 3.8,
        arrivalsTonnes: 380,
        dataSource: 'AGMARKNET / data.gov.in (Govt of India)',
        isLiveSynced: true,
        dateRecorded: new Date().toISOString().split('T')[0],
        lastSyncedAt: new Date().toISOString(),
      },
      {
        id: 'mp-4',
        commodity: 'Grapes',
        variety: 'Thompson Seedless',
        mandiName: 'Pimpalgaon Baswant APMC',
        district: 'Nashik',
        state: 'Maharashtra',
        minPrice: 70,
        maxPrice: 95,
        modalPrice: 85,
        minPriceQuintal: 7000,
        maxPriceQuintal: 9500,
        modalPriceQuintal: 8500,
        gradeAPrice: 92,
        gradeBPrice: 82,
        gradeCPrice: 68,
        trend: 'up',
        changePercent: 7.6,
        arrivalsTonnes: 92,
        dataSource: 'AGMARKNET / data.gov.in (Govt of India)',
        isLiveSynced: true,
        dateRecorded: new Date().toISOString().split('T')[0],
        lastSyncedAt: new Date().toISOString(),
      },
      {
        id: 'mp-5',
        commodity: 'Wheat',
        variety: 'Lokwan / Sharbati 147',
        mandiName: 'Dindori APMC',
        district: 'Nashik',
        state: 'Maharashtra',
        minPrice: 32,
        maxPrice: 42,
        modalPrice: 38,
        minPriceQuintal: 3200,
        maxPriceQuintal: 4200,
        modalPriceQuintal: 3800,
        gradeAPrice: 42,
        gradeBPrice: 38,
        gradeCPrice: 34,
        trend: 'up',
        changePercent: 2.1,
        arrivalsTonnes: 110,
        dataSource: 'AGMARKNET / data.gov.in (Govt of India)',
        isLiveSynced: true,
        dateRecorded: new Date().toISOString().split('T')[0],
        lastSyncedAt: new Date().toISOString(),
      },
      {
        id: 'mp-6',
        commodity: 'Soybean',
        variety: 'Yellow JS 335',
        mandiName: 'Latur APMC (Premier Pulse/Oilseed Hub)',
        district: 'Latur',
        state: 'Maharashtra',
        minPrice: 44,
        maxPrice: 52,
        modalPrice: 48,
        minPriceQuintal: 4400,
        maxPriceQuintal: 5200,
        modalPriceQuintal: 4800,
        gradeAPrice: 52,
        gradeBPrice: 48,
        gradeCPrice: 43,
        trend: 'up',
        changePercent: 1.8,
        arrivalsTonnes: 340,
        dataSource: 'AGMARKNET / data.gov.in (Govt of India)',
        isLiveSynced: true,
        dateRecorded: new Date().toISOString().split('T')[0],
        lastSyncedAt: new Date().toISOString(),
      },
      {
        id: 'mp-7',
        commodity: 'Garlic',
        variety: 'Desi White / G2',
        mandiName: 'Pune Market Yard Gultekdi',
        district: 'Pune',
        state: 'Maharashtra',
        minPrice: 110,
        maxPrice: 165,
        modalPrice: 140,
        minPriceQuintal: 11000,
        maxPriceQuintal: 16500,
        modalPriceQuintal: 14000,
        gradeAPrice: 160,
        gradeBPrice: 140,
        gradeCPrice: 115,
        trend: 'up',
        changePercent: 8.5,
        arrivalsTonnes: 48,
        dataSource: 'AGMARKNET / data.gov.in (Govt of India)',
        isLiveSynced: true,
        dateRecorded: new Date().toISOString().split('T')[0],
        lastSyncedAt: new Date().toISOString(),
      },
      {
        id: 'mp-8',
        commodity: 'Chilli',
        variety: 'Green G4 / Teja',
        mandiName: 'Solapur APMC',
        district: 'Solapur',
        state: 'Maharashtra',
        minPrice: 38,
        maxPrice: 55,
        modalPrice: 46,
        minPriceQuintal: 3800,
        maxPriceQuintal: 5500,
        modalPriceQuintal: 4600,
        gradeAPrice: 52,
        gradeBPrice: 46,
        gradeCPrice: 39,
        trend: 'up',
        changePercent: 5.1,
        arrivalsTonnes: 75,
        dataSource: 'AGMARKNET / data.gov.in (Govt of India)',
        isLiveSynced: true,
        dateRecorded: new Date().toISOString().split('T')[0],
        lastSyncedAt: new Date().toISOString(),
      },
      {
        id: 'mp-9',
        commodity: 'Rice',
        variety: 'Indrayani Fragrant',
        mandiName: 'Pune Market Yard Gultekdi',
        district: 'Pune',
        state: 'Maharashtra',
        minPrice: 50,
        maxPrice: 62,
        modalPrice: 56,
        minPriceQuintal: 5000,
        maxPriceQuintal: 6200,
        modalPriceQuintal: 5600,
        gradeAPrice: 60,
        gradeBPrice: 56,
        gradeCPrice: 49,
        trend: 'stable',
        changePercent: 1.2,
        arrivalsTonnes: 65,
        dataSource: 'AGMARKNET / data.gov.in (Govt of India)',
        isLiveSynced: true,
        dateRecorded: new Date().toISOString().split('T')[0],
        lastSyncedAt: new Date().toISOString(),
      },
      {
        id: 'mp-10',
        commodity: 'Tomato',
        variety: 'Hybrid Vaishali',
        mandiName: 'Mumbai Vashi APMC',
        district: 'Thane',
        state: 'Maharashtra',
        minPrice: 28,
        maxPrice: 42,
        modalPrice: 36,
        minPriceQuintal: 2800,
        maxPriceQuintal: 4200,
        modalPriceQuintal: 3600,
        gradeAPrice: 40,
        gradeBPrice: 36,
        gradeCPrice: 30,
        trend: 'up',
        changePercent: 3.4,
        arrivalsTonnes: 210,
        dataSource: 'AGMARKNET / data.gov.in (Govt of India)',
        isLiveSynced: true,
        dateRecorded: new Date().toISOString().split('T')[0],
        lastSyncedAt: new Date().toISOString(),
      },
      {
        id: 'mp-11',
        commodity: 'Sugarcane',
        variety: 'CO-86032 High Pol',
        mandiName: 'Baramati Co-op Sugar Mill Mandi',
        district: 'Pune',
        state: 'Maharashtra',
        minPrice: 3.2,
        maxPrice: 4.1,
        modalPrice: 3.8,
        minPriceQuintal: 320,
        maxPriceQuintal: 410,
        modalPriceQuintal: 380,
        gradeAPrice: 4.0,
        gradeBPrice: 3.7,
        gradeCPrice: 3.3,
        trend: 'stable',
        changePercent: 0.8,
        arrivalsTonnes: 1250,
        dataSource: 'AGMARKNET / data.gov.in (Govt of India)',
        isLiveSynced: true,
        dateRecorded: new Date().toISOString().split('T')[0],
        lastSyncedAt: new Date().toISOString(),
      },
      {
        id: 'mp-12',
        commodity: 'Sugarcane',
        variety: 'CO-0238',
        mandiName: 'Muzaffarnagar APMC Mandi',
        district: 'Muzaffarnagar',
        state: 'Uttar Pradesh',
        minPrice: 3.4,
        maxPrice: 4.3,
        modalPrice: 3.9,
        minPriceQuintal: 340,
        maxPriceQuintal: 430,
        modalPriceQuintal: 390,
        gradeAPrice: 4.2,
        gradeBPrice: 3.9,
        gradeCPrice: 3.5,
        trend: 'up',
        changePercent: 1.5,
        arrivalsTonnes: 1800,
        dataSource: 'AGMARKNET / data.gov.in (Govt of India)',
        isLiveSynced: true,
        dateRecorded: new Date().toISOString().split('T')[0],
        lastSyncedAt: new Date().toISOString(),
      },
      {
        id: 'mp-13',
        commodity: 'Cotton',
        variety: 'Shankar-6 Long Staple',
        mandiName: 'Jalgaon APMC Cotton Yard',
        district: 'Jalgaon',
        state: 'Maharashtra',
        minPrice: 68,
        maxPrice: 76,
        modalPrice: 72,
        minPriceQuintal: 6800,
        maxPriceQuintal: 7600,
        modalPriceQuintal: 7200,
        gradeAPrice: 75,
        gradeBPrice: 71,
        gradeCPrice: 67,
        trend: 'up',
        changePercent: 4.2,
        arrivalsTonnes: 320,
        dataSource: 'AGMARKNET / data.gov.in (Govt of India)',
        isLiveSynced: true,
        dateRecorded: new Date().toISOString().split('T')[0],
        lastSyncedAt: new Date().toISOString(),
      },
      {
        id: 'mp-14',
        commodity: 'Cotton',
        variety: 'MCU-5 Medium Staple',
        mandiName: 'Rajkot APMC Market Yard',
        district: 'Rajkot',
        state: 'Gujarat',
        minPrice: 70,
        maxPrice: 78,
        modalPrice: 74,
        minPriceQuintal: 7000,
        maxPriceQuintal: 7800,
        modalPriceQuintal: 7400,
        gradeAPrice: 77,
        gradeBPrice: 73,
        gradeCPrice: 69,
        trend: 'up',
        changePercent: 5.0,
        arrivalsTonnes: 450,
        dataSource: 'AGMARKNET / data.gov.in (Govt of India)',
        isLiveSynced: true,
        dateRecorded: new Date().toISOString().split('T')[0],
        lastSyncedAt: new Date().toISOString(),
      },
      {
        id: 'mp-15',
        commodity: 'Maize',
        variety: 'Yellow Hybrid CP-818',
        mandiName: 'Sangamner APMC',
        district: 'Ahmednagar',
        state: 'Maharashtra',
        minPrice: 21,
        maxPrice: 27,
        modalPrice: 24,
        minPriceQuintal: 2100,
        maxPriceQuintal: 2700,
        modalPriceQuintal: 2400,
        gradeAPrice: 26,
        gradeBPrice: 24,
        gradeCPrice: 21,
        trend: 'up',
        changePercent: 3.1,
        arrivalsTonnes: 310,
        dataSource: 'AGMARKNET / data.gov.in (Govt of India)',
        isLiveSynced: true,
        dateRecorded: new Date().toISOString().split('T')[0],
        lastSyncedAt: new Date().toISOString(),
      },
      {
        id: 'mp-16',
        commodity: 'Maize',
        variety: 'Pioneer Rabi Yellow',
        mandiName: 'Davangere APMC Grain Yard',
        district: 'Davangere',
        state: 'Karnataka',
        minPrice: 22,
        maxPrice: 28,
        modalPrice: 25,
        minPriceQuintal: 2200,
        maxPriceQuintal: 2800,
        modalPriceQuintal: 2500,
        gradeAPrice: 27,
        gradeBPrice: 25,
        gradeCPrice: 22,
        trend: 'up',
        changePercent: 2.8,
        arrivalsTonnes: 510,
        dataSource: 'AGMARKNET / data.gov.in (Govt of India)',
        isLiveSynced: true,
        dateRecorded: new Date().toISOString().split('T')[0],
        lastSyncedAt: new Date().toISOString(),
      },
    ];

    // Seed Offers
    this.offers = [
      {
        id: 'off-1',
        listingId: 'crop-1',
        buyerId: 'usr-buyer-1',
        buyerName: 'Maharashtra Agro Fresh Procurements',
        farmerId: 'usr-farmer-1',
        farmerName: 'Sunil Pawar',
        cropTitle: 'Fresh Red Hybrid F1 Tomatoes',
        originalPricePerKg: 32,
        offerPricePerKg: 30,
        quantity: 2000,
        unit: 'kg',
        totalAmount: 60000,
        deliveryDate: '2026-08-30',
        deliveryPreference: 'Farm-Gate Pickup (Dindori, Nashik)',
        status: 'pending',
        notes: 'Ready for full container pickup tomorrow 8 AM with refrigerated vehicle.',
        createdAt: '2026-08-28T14:20:00Z',
        updatedAt: '2026-08-28T14:20:00Z',
      },
      {
        id: 'off-2',
        listingId: 'crop-2',
        buyerId: 'usr-buyer-2',
        buyerName: 'Sahyadri Farm FPO & Exports',
        farmerId: 'usr-farmer-1',
        farmerName: 'Sunil Pawar',
        cropTitle: 'Nashik Red Onion (Lasalgaon Export Quality)',
        originalPricePerKg: 24,
        offerPricePerKg: 22.5,
        quantity: 4000,
        unit: 'kg',
        totalAmount: 90000,
        deliveryDate: '2026-08-31',
        deliveryPreference: 'Pimpalgaon Baswant APMC Delivery',
        status: 'countered',
        counterPrice: 23.5,
        notes: 'Farmer requested ₹23.50/kg for 50mm double-skin quality.',
        createdAt: '2026-08-27T10:00:00Z',
        updatedAt: '2026-08-28T09:00:00Z',
      },
    ];

    // Seed Orders
    this.orders = [
      {
        id: 'ord-101',
        orderNumber: 'ORD-MH-2026-8842',
        offerId: 'off-1',
        listingId: 'crop-1',
        buyerId: 'usr-buyer-1',
        buyerName: 'Maharashtra Agro Fresh Procurements',
        buyerPhone: '+91 98231 45678',
        farmerId: 'usr-farmer-1',
        farmerName: 'Sunil Pawar',
        farmerPhone: '+91 98221 44556',
        cropTitle: 'Fresh Red Hybrid F1 Tomatoes',
        cropType: 'Tomato',
        quantity: 2000,
        unit: 'kg',
        pricePerKg: 30,
        totalAmount: 60000,
        apmcCessFee: 300,
        escrowStatus: 'Escrow Deposited',
        pickupDate: '2026-08-30',
        pickupLocation: 'Farm-Gate Pickup (Dindori, Nashik)',
        apmcHub: 'Nashik APMC Main Yard',
        gatePassQr: 'MH-APMC-PASS-8842-SECURE',
        createdAt: '2026-08-28T16:00:00Z',
      },
      {
        id: 'ord-102',
        orderNumber: 'ORD-MH-2026-7731',
        offerId: 'off-3',
        listingId: 'crop-3',
        buyerId: 'usr-buyer-2',
        buyerName: 'Sahyadri Farm FPO & Exports',
        buyerPhone: '+91 98220 99887',
        farmerId: 'usr-farmer-1',
        farmerName: 'Sunil Pawar',
        farmerPhone: '+91 98221 44556',
        cropTitle: 'Thompson Seedless Table Grapes',
        cropType: 'Grapes',
        quantity: 400,
        unit: 'kg',
        pricePerKg: 85,
        totalAmount: 34000,
        apmcCessFee: 170,
        escrowStatus: 'Payment Released to Farmer',
        pickupDate: '2026-08-24',
        pickupLocation: 'Dindori Farmpack House',
        apmcHub: 'Pimpalgaon Baswant APMC',
        gatePassQr: 'MH-APMC-PASS-7731-SETTLED',
        createdAt: '2026-08-24T09:00:00Z',
      },
    ];

    // Seed Payments
    this.payments = [
      {
        id: 'pay-102',
        orderId: 'ord-102',
        buyerId: 'usr-buyer-2',
        farmerId: 'usr-farmer-1',
        amount: 34170,
        currency: 'INR',
        paymentProvider: 'Razorpay',
        providerOrderId: 'order_test_7731ord',
        providerPaymentId: 'pay_test_7731rzp',
        paymentStatus: 'PAID',
        paidAt: '2026-08-24T10:30:00Z',
        createdAt: '2026-08-24T10:00:00Z',
        updatedAt: '2026-08-24T10:30:00Z',
      },
    ];

    // Seed Messages
    this.messages = [
      {
        id: 'msg-1',
        conversationId: 'conv-usr-buyer-1-usr-farmer-1',
        senderId: 'usr-buyer-1',
        senderName: 'Rajesh Sharma (Maharashtra Agro Fresh)',
        senderRole: 'buyer',
        receiverId: 'usr-farmer-1',
        text: 'Namaste Sunil ji. We are interested in your 2,500 kg Abhinav Hybrid Tomato batch.',
        isRead: true,
        createdAt: '2026-08-28T14:15:00Z',
      },
      {
        id: 'msg-2',
        conversationId: 'conv-usr-buyer-1-usr-farmer-1',
        senderId: 'usr-buyer-1',
        senderName: 'Rajesh Sharma (Maharashtra Agro Fresh)',
        senderRole: 'buyer',
        receiverId: 'usr-farmer-1',
        text: 'I have submitted a formal APMC escrow bid of ₹30/kg for 2,000 kg.',
        isOfferCard: true,
        offerData: {
          cropTitle: 'Fresh Red Hybrid F1 Tomatoes',
          pricePerKg: 30,
          quantity: 2000,
          totalAmount: 60000,
        },
        isRead: true,
        createdAt: '2026-08-28T14:20:00Z',
      },
      {
        id: 'msg-3',
        conversationId: 'conv-usr-buyer-1-usr-farmer-1',
        senderId: 'usr-farmer-1',
        senderName: 'Sunil Pawar',
        senderRole: 'farmer',
        receiverId: 'usr-buyer-1',
        text: 'Namaste Rajesh ji. The tomatoes are export-grade with solid firmness. Looking forward to dispatch.',
        isRead: true,
        createdAt: '2026-08-28T14:30:00Z',
      },
    ];

    // Seed Notifications
    this.notifications = [
      {
        id: 'notif-1',
        userId: 'usr-farmer-1',
        title: 'New Bid Received: ₹30/kg',
        subtitle: 'Maharashtra Agro Fresh offered ₹60,000 for your Hybrid Tomato listing.',
        type: 'offer',
        read: false,
        actionScreen: 'offers',
        createdAt: '2026-08-28T14:20:00Z',
      },
      {
        id: 'notif-2',
        userId: 'usr-farmer-1',
        title: 'Mandi Price Alert: Grapes +8.1%',
        subtitle: 'Pimpalgaon Baswant APMC model price increased to ₹80/kg.',
        type: 'price',
        read: false,
        actionScreen: 'market_prices',
        createdAt: '2026-08-29T06:00:00Z',
      },
      {
        id: 'notif-3',
        userId: 'usr-farmer-1',
        title: 'Escrow Payout Credited: ₹34,000',
        subtitle: 'Payment released to your SBI Account for Grapes Order #ORD-MH-2026-7731.',
        type: 'order',
        read: true,
        actionScreen: 'orders',
        createdAt: '2026-08-24T18:00:00Z',
      },
    ];
  }
}

export const dataStore = new DataStore();
