import { Router, Response } from 'express';
import { dataStore, OfferEntity, OrderEntity } from '../services/dataStore';
import { authenticateToken, requireRole, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

/**
 * GET /api/offers
 * List offers relevant to the user (Farmer receives bids, Buyer tracks placed bids, Admin sees all)
 */
router.get('/', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  if (!req.user) {
    res.status(401).json({ success: false, error: 'Unauthenticated' });
    return;
  }

  let result = dataStore.offers;

  if (req.user.role === 'farmer') {
    result = result.filter((o) => o.farmerId === req.user?.id);
  } else if (req.user.role === 'buyer') {
    result = result.filter((o) => o.buyerId === req.user?.id);
  }

  res.json({
    success: true,
    total: result.length,
    offers: result,
  });
});

/**
 * POST /api/offers
 * Buyer creates a new offer/bid on a crop listing
 */
router.post('/', authenticateToken, requireRole(['buyer']), (req: AuthenticatedRequest, res: Response): void => {
  if (!req.user) {
    res.status(401).json({ success: false, error: 'Unauthenticated' });
    return;
  }

  const { listingId, offerPricePerKg, quantity, deliveryDate, deliveryPreference, notes } = req.body;

  if (!listingId || !offerPricePerKg || !quantity) {
    res.status(400).json({ success: false, error: 'listingId, offerPricePerKg, and quantity are required' });
    return;
  }

  const crop = dataStore.crops.find((c) => c.id === listingId);
  if (!crop) {
    res.status(404).json({ success: false, error: 'Crop listing not found' });
    return;
  }

  const numPrice = Number(offerPricePerKg);
  const numQty = Number(quantity);
  const totalAmount = numPrice * numQty;

  const newOffer: OfferEntity = {
    id: `off-${Date.now()}`,
    listingId: crop.id,
    buyerId: req.user.id,
    buyerName: req.user.fullName,
    farmerId: crop.farmerId,
    farmerName: crop.farmerName,
    cropTitle: crop.title,
    originalPricePerKg: crop.pricePerKg,
    offerPricePerKg: numPrice,
    quantity: numQty,
    unit: crop.unit,
    totalAmount,
    deliveryDate: deliveryDate || new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
    deliveryPreference: deliveryPreference || 'Farm-Gate Direct Pickup',
    status: 'pending',
    notes: notes || '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  dataStore.offers.unshift(newOffer);

  // Notify farmer
  dataStore.notifications.unshift({
    id: `notif-${Date.now()}`,
    userId: crop.farmerId,
    title: `New Offer Received: ₹${numPrice}/${crop.unit}`,
    subtitle: `${req.user.fullName} placed a bid of ₹${totalAmount.toLocaleString()} for ${crop.title}.`,
    type: 'offer',
    read: false,
    actionScreen: 'offers',
    createdAt: new Date().toISOString(),
  });

  res.status(201).json({
    success: true,
    message: 'Offer placed successfully with APMC Escrow commitment',
    offer: newOffer,
  });
});

/**
 * POST /api/offers/:id/accept
 * Farmer accepts a buyer offer OR Buyer accepts a farmer counter-offer -> Automatically transitions to Escrow Trade Order
 */
router.post('/:id/accept', authenticateToken, requireRole(['farmer', 'buyer', 'admin']), (req: AuthenticatedRequest, res: Response): void => {
  const offer = dataStore.offers.find((o) => o.id === req.params.id);

  if (!offer) {
    res.status(404).json({ success: false, error: 'Offer not found' });
    return;
  }

  const isFarmer = offer.farmerId === req.user?.id;
  const isBuyer = offer.buyerId === req.user?.id;
  const isAdmin = req.user?.role === 'admin';

  if (!isFarmer && !isBuyer && !isAdmin) {
    res.status(403).json({ success: false, error: 'Unauthorized to accept this offer' });
    return;
  }

  // If buyer is accepting, offer must have been countered or pending
  if (isBuyer && offer.status !== 'countered' && !isAdmin) {
    res.status(400).json({ success: false, error: 'Buyer can only accept after farmer proposes a counter-offer' });
    return;
  }

  offer.status = 'accepted';
  offer.updatedAt = new Date().toISOString();

  const finalRate = offer.counterPrice || offer.offerPricePerKg;
  const totalAmount = finalRate * offer.quantity;
  const apmcCess = Math.round(totalAmount * 0.005);
  const orderNumber = `ORD-MH-2026-${Math.floor(1000 + Math.random() * 9000)}`;

  // Automatically initialize Escrow Protected Order
  const newOrder: OrderEntity = {
    id: `ord-${Date.now()}`,
    orderNumber,
    offerId: offer.id,
    listingId: offer.listingId,
    buyerId: offer.buyerId,
    buyerName: offer.buyerName,
    buyerPhone: isBuyer ? (req.user?.phone || '+91 98231 45678') : '+91 98231 45678',
    farmerId: offer.farmerId,
    farmerName: offer.farmerName,
    farmerPhone: isFarmer ? (req.user?.phone || '+91 98221 44556') : '+91 98221 44556',
    cropTitle: offer.cropTitle,
    cropType: 'Produce',
    quantity: offer.quantity,
    unit: offer.unit,
    pricePerKg: finalRate,
    totalAmount,
    apmcCessFee: apmcCess,
    escrowStatus: 'Escrow Deposited',
    pickupDate: offer.deliveryDate,
    pickupLocation: offer.deliveryPreference,
    apmcHub: 'Nashik APMC Main Yard',
    gatePassQr: `MH-APMC-${orderNumber}-QR-SECURE`,
    createdAt: new Date().toISOString(),
  };

  dataStore.orders.unshift(newOrder);

  // Notify the other party of acceptance
  const notifyTargetId = isFarmer ? offer.buyerId : offer.farmerId;
  const actorName = isFarmer ? offer.farmerName : offer.buyerName;

  dataStore.notifications.unshift({
    id: `notif-${Date.now()}`,
    userId: notifyTargetId,
    title: `Trade Finalized: ${offer.cropTitle}`,
    subtitle: `${actorName} accepted trade at ₹${finalRate}/${offer.unit}. Order #${orderNumber} created with locked APMC Escrow.`,
    type: 'order',
    read: false,
    actionScreen: 'orders',
    createdAt: new Date().toISOString(),
  });

  res.json({
    success: true,
    message: 'Offer accepted and APMC Escrow Order created!',
    offer,
    order: newOrder,
  });
});

/**
 * POST /api/offers/:id/counter
 * Farmer proposes a counter price
 */
router.post('/:id/counter', authenticateToken, requireRole(['farmer']), (req: AuthenticatedRequest, res: Response): void => {
  const { counterPrice, notes } = req.body;

  if (!counterPrice || isNaN(Number(counterPrice))) {
    res.status(400).json({ success: false, error: 'Valid counterPrice is required' });
    return;
  }

  const offer = dataStore.offers.find((o) => o.id === req.params.id);
  if (!offer) {
    res.status(404).json({ success: false, error: 'Offer not found' });
    return;
  }

  offer.status = 'countered';
  offer.counterPrice = Number(counterPrice);
  if (notes) offer.notes = notes;
  offer.updatedAt = new Date().toISOString();

  // Notify buyer
  dataStore.notifications.unshift({
    id: `notif-${Date.now()}`,
    userId: offer.buyerId,
    title: `Counter-Offer from Farmer: ₹${counterPrice}/${offer.unit}`,
    subtitle: `Farmer countered your bid on ${offer.cropTitle}.`,
    type: 'offer',
    read: false,
    actionScreen: 'offers',
    createdAt: new Date().toISOString(),
  });

  res.json({
    success: true,
    message: 'Counter-offer submitted to buyer',
    offer,
  });
});

/**
 * POST /api/offers/:id/reject
 * Reject offer
 */
router.post('/:id/reject', authenticateToken, requireRole(['farmer', 'buyer']), (req: AuthenticatedRequest, res: Response): void => {
  const offer = dataStore.offers.find((o) => o.id === req.params.id);
  if (!offer) {
    res.status(404).json({ success: false, error: 'Offer not found' });
    return;
  }

  offer.status = 'rejected';
  offer.updatedAt = new Date().toISOString();

  res.json({
    success: true,
    message: 'Offer rejected',
    offer,
  });
});

export default router;
