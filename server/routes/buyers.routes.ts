import { Router, Request, Response } from 'express';
import { dataStore } from '../services/dataStore';
import { authenticateToken, requireRole, optionalAuth, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

/**
 * GET /api/buyers
 * List verified APMC institutional buyers, aggregators, exporters
 */
router.get('/', optionalAuth, (req: Request, res: Response): void => {
  const { district, commodity, search } = req.query;

  let result = dataStore.buyers;

  if (district && typeof district === 'string' && district !== 'All') {
    result = result.filter((b) => b.district.toLowerCase() === district.toLowerCase());
  }

  if (commodity && typeof commodity === 'string') {
    result = result.filter((b) =>
      b.preferredCommodities.some((c) => c.toLowerCase().includes(commodity.toLowerCase()))
    );
  }

  if (search && typeof search === 'string') {
    const q = search.toLowerCase();
    result = result.filter(
      (b) =>
        b.companyName.toLowerCase().includes(q) ||
        b.contactPerson.toLowerCase().includes(q) ||
        b.apmcLicenseNumber.toLowerCase().includes(q)
    );
  }

  res.json({
    success: true,
    total: result.length,
    buyers: result,
  });
});

/**
 * GET /api/buyers/:id
 * Get buyer profile by ID
 */
router.get('/:id', optionalAuth, (req: Request, res: Response): void => {
  const buyer = dataStore.buyers.find(
    (b) => b.id === req.params.id || b.userId === req.params.id
  );

  if (!buyer) {
    res.status(404).json({ success: false, error: 'Buyer profile not found' });
    return;
  }

  res.json({
    success: true,
    buyer,
  });
});

/**
 * PUT /api/buyers/me
 * Update buyer profile preferences
 */
router.put('/me', authenticateToken, requireRole(['buyer']), (req: AuthenticatedRequest, res: Response): void => {
  if (!req.user) {
    res.status(401).json({ success: false, error: 'Unauthenticated' });
    return;
  }

  const buyerIndex = dataStore.buyers.findIndex((b) => b.userId === req.user?.id);

  if (buyerIndex === -1) {
    res.status(404).json({ success: false, error: 'Buyer profile not found' });
    return;
  }

  const current = dataStore.buyers[buyerIndex];
  const { companyName, businessType, gstNumber, address, district, preferredCommodities, procurementRadiusKm } = req.body;

  dataStore.buyers[buyerIndex] = {
    ...current,
    companyName: companyName || current.companyName,
    businessType: businessType || current.businessType,
    gstNumber: gstNumber || current.gstNumber,
    address: address || current.address,
    district: district || current.district,
    preferredCommodities: preferredCommodities || current.preferredCommodities,
    procurementRadiusKm: procurementRadiusKm !== undefined ? Number(procurementRadiusKm) : current.procurementRadiusKm,
  };

  res.json({
    success: true,
    message: 'Buyer profile updated successfully',
    buyer: dataStore.buyers[buyerIndex],
  });
});

export default router;
