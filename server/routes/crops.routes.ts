import { Router, Request, Response } from 'express';
import { dataStore, CropListingEntity } from '../services/dataStore';
import { authenticateToken, requireRole, optionalAuth, AuthenticatedRequest } from '../middleware/auth';
import { getRealCropImage } from '../utils/cropImages';

const router = Router();

/**
 * GET /api/crops
 * Marketplace search and filter query
 */
router.get('/', optionalAuth, (req: Request, res: Response): void => {
  const { search, cropType, grade, district, organic, minPrice, maxPrice, sortBy } = req.query;

  let result = [...dataStore.crops.filter((c) => c.isActive)];

  if (search && typeof search === 'string') {
    const q = search.toLowerCase();
    result = result.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.cropType.toLowerCase().includes(q) ||
        c.location.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q)
    );
  }

  if (cropType && typeof cropType === 'string' && cropType !== 'All') {
    result = result.filter((c) => c.cropType.toLowerCase() === cropType.toLowerCase());
  }

  if (grade && typeof grade === 'string' && grade !== 'All') {
    result = result.filter((c) => c.grade === grade);
  }

  if (district && typeof district === 'string' && district !== 'All') {
    result = result.filter((c) => c.district.toLowerCase() === district.toLowerCase());
  }

  if (organic === 'true') {
    result = result.filter((c) => c.organic === true);
  }

  if (minPrice && !isNaN(Number(minPrice))) {
    result = result.filter((c) => c.pricePerKg >= Number(minPrice));
  }

  if (maxPrice && !isNaN(Number(maxPrice))) {
    result = result.filter((c) => c.pricePerKg <= Number(maxPrice));
  }

  // Sorting
  if (sortBy === 'price_asc') {
    result.sort((a, b) => a.pricePerKg - b.pricePerKg);
  } else if (sortBy === 'price_desc') {
    result.sort((a, b) => b.pricePerKg - a.pricePerKg);
  } else if (sortBy === 'quantity_desc') {
    result.sort((a, b) => b.quantity - a.quantity);
  } else {
    // Default newest first
    result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  res.json({
    success: true,
    total: result.length,
    crops: result,
  });
});

/**
 * GET /api/crops/my-listings
 * Get listings authored by the authenticated farmer
 */
router.get('/my-listings', authenticateToken, requireRole(['farmer']), (req: AuthenticatedRequest, res: Response): void => {
  const listings = dataStore.crops.filter((c) => c.farmerId === req.user?.id);
  res.json({
    success: true,
    total: listings.length,
    listings,
  });
});

/**
 * GET /api/crops/:id
 * Get single crop listing details
 */
router.get('/:id', optionalAuth, (req: Request, res: Response): void => {
  const crop = dataStore.crops.find((c) => c.id === req.params.id);

  if (!crop) {
    res.status(404).json({ success: false, error: 'Crop listing not found' });
    return;
  }

  // Increment views
  crop.viewsCount += 1;

  res.json({
    success: true,
    crop,
  });
});

/**
 * POST /api/crops
 * Post a new crop batch (Farmer role only)
 */
router.post('/', authenticateToken, requireRole(['farmer']), (req: AuthenticatedRequest, res: Response): void => {
  if (!req.user) {
    res.status(401).json({ success: false, error: 'Unauthenticated' });
    return;
  }

  const {
    title,
    cropType,
    variety,
    quantity,
    unit,
    pricePerKg,
    grade,
    organic,
    harvestDate,
    shelfLifeDays,
    location,
    district,
    images,
    description,
  } = req.body;

  if (!title || !cropType || !quantity || !pricePerKg) {
    res.status(400).json({ success: false, error: 'Required fields: title, cropType, quantity, pricePerKg' });
    return;
  }

  const newCrop: CropListingEntity = {
    id: `crop-${Date.now()}`,
    farmerId: req.user.id,
    farmerName: req.user.fullName,
    farmerPhone: req.user.phone || '+91 98221 44556',
    title,
    cropType,
    variety: variety || 'Standard',
    quantity: Number(quantity),
    unit: unit || 'kg',
    pricePerKg: Number(pricePerKg),
    grade: grade || 'Grade A',
    organic: Boolean(organic),
    harvestDate: harvestDate || new Date().toISOString().split('T')[0],
    shelfLifeDays: shelfLifeDays ? Number(shelfLifeDays) : 10,
    apmcMandiBenchmark: Math.round(Number(pricePerKg) * 0.92),
    location: location || `${district || 'Nashik'}, Maharashtra`,
    district: district || 'Nashik',
    images: images && images.length > 0 ? images : [getRealCropImage(`${cropType} ${title}`)],
    description: description || 'Fresh farm produce ready for APMC inspection and pickup.',
    isActive: true,
    viewsCount: 1,
    createdAt: new Date().toISOString(),
  };

  dataStore.crops.unshift(newCrop);

  res.status(201).json({
    success: true,
    message: 'Crop listing published successfully',
    crop: newCrop,
  });
});

/**
 * DELETE /api/crops/:id
 * Delete or deactivate a listing
 */
router.delete('/:id', authenticateToken, requireRole(['farmer', 'admin']), (req: AuthenticatedRequest, res: Response): void => {
  const cropIndex = dataStore.crops.findIndex((c) => c.id === req.params.id);

  if (cropIndex === -1) {
    res.status(404).json({ success: false, error: 'Crop listing not found' });
    return;
  }

  const crop = dataStore.crops[cropIndex];
  if (req.user?.role !== 'admin' && crop.farmerId !== req.user?.id) {
    res.status(403).json({ success: false, error: 'Not authorized to delete this listing' });
    return;
  }

  dataStore.crops.splice(cropIndex, 1);

  res.json({
    success: true,
    message: 'Crop listing removed successfully',
  });
});

export default router;
