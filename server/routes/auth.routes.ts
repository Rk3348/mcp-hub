import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { dataStore, UserEntity, FarmerProfileEntity, BuyerProfileEntity } from '../services/dataStore';
import { generateToken, authenticateToken, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

// In-memory OTP store with 5-min expiry and rate limiting
interface OtpRecord {
  identifier: string; // phone or email
  otpHash: string;
  expiresAt: number;
  attempts: number;
}
const otpStore = new Map<string, OtpRecord>();

/**
 * POST /api/auth/send-otp
 * Generates and sends a 6-digit OTP (expires in 5 minutes)
 */
router.post('/send-otp', async (req: Request, res: Response): Promise<void> => {
  try {
    const { phone, email } = req.body;
    const identifier = phone || email;

    if (!identifier) {
      res.status(400).json({ success: false, error: 'Mobile number or email is required to send OTP' });
      return;
    }

    // Rate limit check: prevent rapid spamming (e.g. within 30s)
    const existing = otpStore.get(identifier);
    if (existing && Date.now() - (existing.expiresAt - 300 * 1000) < 30000) {
      res.status(429).json({ success: false, error: 'Please wait 30 seconds before requesting a new OTP.' });
      return;
    }

    // Generate 6-digit OTP
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const otpHash = await bcrypt.hash(otpCode, 8);
    const expiresAt = Date.now() + 5 * 60 * 1000; // 5 minutes

    otpStore.set(identifier, {
      identifier,
      otpHash,
      expiresAt,
      attempts: 0,
    });

    // Log for simulated SMS/email provider gateway
    console.log(`[AgriConnect SMS/Email OTP Gateway] Sent OTP ${otpCode} to ${identifier}`);

    res.json({
      success: true,
      message: 'OTP sent successfully to your registered mobile/email',
      // Included for convenient testing in development preview
      devOtp: otpCode,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Error sending OTP' });
  }
});

/**
 * POST /api/auth/verify-otp
 * Verifies 6-digit OTP
 */
router.post('/verify-otp', async (req: Request, res: Response): Promise<void> => {
  try {
    const { phone, email, otp } = req.body;
    const identifier = phone || email;

    if (!identifier || !otp) {
      res.status(400).json({ success: false, error: 'Identifier and OTP are required' });
      return;
    }

    const record = otpStore.get(identifier);
    if (!record) {
      res.status(400).json({ success: false, error: 'No active OTP found. Please request a new OTP.' });
      return;
    }

    if (Date.now() > record.expiresAt) {
      otpStore.delete(identifier);
      res.status(400).json({ success: false, error: 'OTP has expired (valid for 5 minutes). Please request a new one.' });
      return;
    }

    if (record.attempts >= 5) {
      otpStore.delete(identifier);
      res.status(400).json({ success: false, error: 'Maximum verification attempts exceeded. Please request a new OTP.' });
      return;
    }

    record.attempts++;
    const isMatch = await bcrypt.compare(otp, record.otpHash);
    if (!isMatch) {
      res.status(400).json({ success: false, error: `Invalid OTP. ${5 - record.attempts} attempts remaining.` });
      return;
    }

    // Clear OTP after successful verification
    otpStore.delete(identifier);

    res.json({
      success: true,
      message: 'OTP verified successfully',
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Error verifying OTP' });
  }
});

/**
 * POST /api/auth/register
 * Register a new user (Farmer, Buyer, or Admin)
 */
router.post('/register', async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password, fullName, phone, role, district, farmName, companyName, apmcLicenseNumber } = req.body;

    if (!fullName || !phone || !role) {
      res.status(400).json({ success: false, error: 'Full name, phone, and role are required' });
    }

    const checkEmail = email ? email.toLowerCase() : `${phone}@mcphub.in`;
    const existingUser = dataStore.users.find((u) => u.email.toLowerCase() === checkEmail || u.phone === phone);
    if (existingUser) {
      res.status(400).json({ success: false, error: 'A user with this email or mobile number already exists' });
      return;
    }

    const passwordHash = await bcrypt.hash(password || 'agri1234', 10);
    const newUserId = `usr-${role}-${Date.now()}`;

    const newUser: UserEntity = {
      id: newUserId,
      email: checkEmail,
      passwordHash,
      fullName,
      phone,
      role: role as 'farmer' | 'buyer' | 'admin',
      isVerified: true,
      preferredLanguage: 'en',
      createdAt: new Date().toISOString(),
    };

    dataStore.users.push(newUser);

    // Create respective role profile
    if (role === 'farmer') {
      const farmerProfile: FarmerProfileEntity = {
        id: `frm-${Date.now()}`,
        userId: newUserId,
        fullName,
        farmName: farmName || `${fullName}'s Farm`,
        village: 'Dindori',
        taluka: 'Dindori',
        district: district || 'Nashik',
        state: 'Maharashtra',
        pinCode: '422202',
        totalAcreage: 5.0,
        primaryCrops: ['Tomato', 'Onion', 'Grapes'],
        bankAccountNumber: 'XXXX-XXXX-1234',
        bankIfsc: 'SBIN0004128',
        bankName: 'State Bank of India',
        apmcPassbookNumber: `MH-APMC-F-${Math.floor(1000 + Math.random() * 9000)}`,
        trustScore: 5.0,
        completedTradesCount: 0,
        organicCertified: false,
        createdAt: new Date().toISOString(),
      };
      dataStore.farmers.push(farmerProfile);
    } else if (role === 'buyer') {
      const buyerProfile: BuyerProfileEntity = {
        id: `byr-${Date.now()}`,
        userId: newUserId,
        companyName: companyName || `${fullName} Agro Enterprises`,
        businessType: 'Direct Procurement & Mandi Wholesaler',
        apmcLicenseNumber: apmcLicenseNumber || `MH-APMC-LIC-${Math.floor(1000 + Math.random() * 9000)}`,
        gstNumber: '27AABCM1234F1Z1',
        address: 'Sector 19, APMC Yard',
        district: district || 'Pune',
        state: 'Maharashtra',
        preferredCommodities: ['Tomato', 'Onion', 'Grapes', 'Rice'],
        escrowBalance: 100000,
        procurementRadiusKm: 150,
        verificationStatus: 'verified',
        rating: 5.0,
        completedTradesCount: 0,
        contactPerson: fullName,
        phone,
        createdAt: new Date().toISOString(),
      };
      dataStore.buyers.push(buyerProfile);
    }

    const token = generateToken({
      id: newUser.id,
      email: newUser.email,
      role: newUser.role,
      fullName: newUser.fullName,
      phone: newUser.phone,
    });

    res.status(201).json({
      success: true,
      message: 'Account registered successfully',
      token,
      user: {
        id: newUser.id,
        email: newUser.email,
        fullName: newUser.fullName,
        phone: newUser.phone,
        role: newUser.role,
        isVerified: newUser.isVerified,
        avatarUrl: newUser.avatarUrl,
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Server error during registration' });
  }
});

/**
 * POST /api/auth/login
 * Verify credentials and return signed JWT token
 */
router.post('/login', async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, phone, password, role } = req.body;
    const identifier = email || phone;

    if (!identifier) {
      res.status(400).json({ success: false, error: 'Email or mobile number is required for login' });
      return;
    }

    const user = dataStore.users.find(
      (u) => u.email.toLowerCase() === identifier.toLowerCase() || u.phone === identifier
    );

    if (!user) {
      res.status(401).json({ success: false, error: 'Invalid credentials. User not found. Please register first.' });
      return;
    }

    if (password) {
      const isMatch = await bcrypt.compare(password, user.passwordHash);
      if (!isMatch) {
        res.status(401).json({ success: false, error: 'Invalid credentials. Incorrect password.' });
        return;
      }
    }

    if (role && user.role !== role) {
      res.status(403).json({
        success: false,
        error: `User account is registered as '${user.role}', but you requested login as '${role}'`,
      });
      return;
    }

    const token = generateToken({
      id: user.id,
      email: user.email,
      role: user.role,
      fullName: user.fullName,
      phone: user.phone,
    });

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        phone: user.phone,
        role: user.role,
        isVerified: user.isVerified,
        avatarUrl: user.avatarUrl,
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Server error during login' });
  }
});

/**
 * GET /api/auth/me
 * Returns the currently authenticated user's profile and data
 */
router.get('/me', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  if (!req.user) {
    res.status(401).json({ success: false, error: 'Unauthenticated' });
    return;
  }

  const user = dataStore.users.find((u) => u.id === req.user?.id);
  if (!user) {
    res.status(404).json({ success: false, error: 'User not found' });
    return;
  }

  let profileData: any = null;
  if (user.role === 'farmer') {
    profileData = dataStore.farmers.find((f) => f.userId === user.id) || null;
  } else if (user.role === 'buyer') {
    profileData = dataStore.buyers.find((b) => b.userId === user.id) || null;
  }

  res.json({
    success: true,
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      phone: user.phone,
      role: user.role,
      isVerified: user.isVerified,
      avatarUrl: user.avatarUrl,
      profile: profileData,
    },
  });
});

export default router;
