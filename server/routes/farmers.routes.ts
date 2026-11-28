import { Router, Request, Response } from 'express';
import { dataStore } from '../services/dataStore';
import { authenticateToken, requireRole, optionalAuth, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

/**
 * GET /api/farmers
 * List farmers, with district and crop filters
 */
router.get('/', optionalAuth, (req: Request, res: Response): void => {
  const { district, crop } = req.query;

  let result = dataStore.farmers;

  if (district && typeof district === 'string' && district !== 'All') {
    result = result.filter((f) => f.district.toLowerCase() === district.toLowerCase());
  }

  if (crop && typeof crop === 'string') {
    result = result.filter((f) =>
      f.primaryCrops.some((c) => c.toLowerCase().includes(crop.toLowerCase()))
    );
  }

  res.json({
    success: true,
    total: result.length,
    farmers: result,
  });
});

/**
 * GET /api/farmers/:id
 * Get specific farmer profile and active listings
 */
router.get('/:id', optionalAuth, (req: Request, res: Response): void => {
  const farmer = dataStore.farmers.find(
    (f) => f.id === req.params.id || f.userId === req.params.id
  );

  if (!farmer) {
    res.status(404).json({ success: false, error: 'Farmer profile not found' });
    return;
  }

  const listings = dataStore.crops.filter((c) => c.farmerId === farmer.userId && c.isActive);

  res.json({
    success: true,
    farmer,
    activeListings: listings,
  });
});

/**
 * PUT /api/farmers/me
 * Update farmer profile (acreage, village, bank details, accreditation)
 */
router.put('/me', authenticateToken, requireRole(['farmer']), (req: AuthenticatedRequest, res: Response): void => {
  if (!req.user) {
    res.status(401).json({ success: false, error: 'Unauthenticated' });
    return;
  }

  const farmerIndex = dataStore.farmers.findIndex((f) => f.userId === req.user?.id);

  if (farmerIndex === -1) {
    res.status(404).json({ success: false, error: 'Farmer profile not found' });
    return;
  }

  const current = dataStore.farmers[farmerIndex];
  const {
    farmName,
    village,
    taluka,
    district,
    pinCode,
    totalAcreage,
    primaryCrops,
    bankAccountNumber,
    bankIfsc,
    bankName,
    organicCertified,
  } = req.body;

  dataStore.farmers[farmerIndex] = {
    ...current,
    farmName: farmName || current.farmName,
    village: village || current.village,
    taluka: taluka || current.taluka,
    district: district || current.district,
    pinCode: pinCode || current.pinCode,
    totalAcreage: totalAcreage !== undefined ? Number(totalAcreage) : current.totalAcreage,
    primaryCrops: primaryCrops || current.primaryCrops,
    bankAccountNumber: bankAccountNumber || current.bankAccountNumber,
    bankIfsc: bankIfsc || current.bankIfsc,
    bankName: bankName || current.bankName,
    organicCertified: organicCertified !== undefined ? Boolean(organicCertified) : current.organicCertified,
  };

  res.json({
    success: true,
    message: 'Farmer profile updated successfully',
    farmer: dataStore.farmers[farmerIndex],
  });
});

export default router;
