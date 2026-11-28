import { Router, Response } from 'express';
import { dataStore } from '../services/dataStore';
import { authenticateToken, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

/**
 * GET /api/orders
 * List orders for the authenticated user
 */
router.get('/', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  if (!req.user) {
    res.status(401).json({ success: false, error: 'Unauthenticated' });
    return;
  }

  let result = dataStore.orders;

  if (req.user.role === 'farmer') {
    result = result.filter((o) => o.farmerId === req.user?.id);
  } else if (req.user.role === 'buyer') {
    result = result.filter((o) => o.buyerId === req.user?.id);
  }

  res.json({
    success: true,
    total: result.length,
    orders: result,
  });
});

/**
 * GET /api/orders/:id
 * Get single order details
 */
router.get('/:id', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  const order = dataStore.orders.find((o) => o.id === req.params.id || o.orderNumber === req.params.id);

  if (!order) {
    res.status(404).json({ success: false, error: 'Order not found' });
    return;
  }

  res.json({
    success: true,
    order,
  });
});

/**
 * GET /api/orders/:id/gate-pass
 * Get APMC Mandi Electronic Gate Pass
 */
router.get('/:id/gate-pass', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  const order = dataStore.orders.find((o) => o.id === req.params.id || o.orderNumber === req.params.id);

  if (!order) {
    res.status(404).json({ success: false, error: 'Order not found' });
    return;
  }

  res.json({
    success: true,
    gatePass: {
      orderNumber: order.orderNumber,
      apmcHub: order.apmcHub,
      cropTitle: order.cropTitle,
      farmerName: order.farmerName,
      buyerName: order.buyerName,
      quantity: `${order.quantity} ${order.unit}`,
      qrCodePayload: order.gatePassQr,
      pickupDate: order.pickupDate,
      pickupLocation: order.pickupLocation,
      status: order.escrowStatus,
      validUntil: new Date(Date.now() + 86400000 * 3).toISOString(),
    },
  });
});

/**
 * GET /api/orders/:id/invoice
 * Generate trade tax e-invoice
 */
router.get('/:id/invoice', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  const order = dataStore.orders.find((o) => o.id === req.params.id || o.orderNumber === req.params.id);

  if (!order) {
    res.status(404).json({ success: false, error: 'Order not found' });
    return;
  }

  const cess = Math.round(order.totalAmount * 0.005);
  const farmerNetPayout = order.totalAmount - cess;

  res.json({
    success: true,
    invoice: {
      invoiceNumber: `INV-${order.orderNumber}`,
      date: order.createdAt,
      farmer: {
        name: order.farmerName,
        phone: order.farmerPhone,
      },
      buyer: {
        name: order.buyerName,
        phone: order.buyerPhone,
      },
      items: [
        {
          commodity: order.cropTitle,
          quantity: order.quantity,
          unit: order.unit,
          ratePerUnit: order.pricePerKg,
          subtotal: order.totalAmount,
        },
      ],
      grossAmount: order.totalAmount,
      apmcCessFee: cess,
      farmerNetPayout,
      regulatoryNotice: 'Verified under Maharashtra Agricultural Produce Marketing (Regulation) Act, 1963.',
    },
  });
});

export default router;
