import { Router, Response } from 'express';
import { dataStore, OrderEntity } from '../services/dataStore';
import { authenticateToken, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

/**
 * GET /api/escrow/summary
 * Total APMC Escrow pool metrics & active guarantees
 */
router.get('/summary', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  const activeOrders = dataStore.orders.filter(
    (o) => o.escrowStatus !== 'Payment Released to Farmer'
  );
  const settledOrders = dataStore.orders.filter(
    (o) => o.escrowStatus === 'Payment Released to Farmer'
  );

  const activeEscrowPool = activeOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const totalSettledLifetime = settledOrders.reduce((sum, o) => sum + o.totalAmount, 0);

  res.json({
    success: true,
    activeEscrowPool,
    totalSettledLifetime,
    activeProtectedTrades: activeOrders.length,
    settledTradesCount: settledOrders.length,
    apmcTrustIndex: '100% Guaranteed',
  });
});

/**
 * GET /api/escrow/order/:orderId
 * Get escrow transaction and milestone details
 */
router.get('/order/:orderId', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  const order = dataStore.orders.find(
    (o) => o.id === req.params.orderId || o.orderNumber === req.params.orderId
  );

  if (!order) {
    res.status(404).json({ success: false, error: 'Order not found' });
    return;
  }

  const milestones = [
    {
      step: 1,
      title: 'Escrow Deposited',
      description: 'Buyer funds locked in APMC Trust Account.',
      completed: true,
    },
    {
      step: 2,
      title: 'Dispatched',
      description: 'Produce loaded and transit gate pass active.',
      completed: ['Dispatched', 'Quality Inspected', 'Payment Released to Farmer'].includes(order.escrowStatus),
    },
    {
      step: 3,
      title: 'Quality Inspected',
      description: 'APMC mandi assaying lab verified grade and weight.',
      completed: ['Quality Inspected', 'Payment Released to Farmer'].includes(order.escrowStatus),
    },
    {
      step: 4,
      title: 'Payment Released to Farmer',
      description: 'Direct NEFT/RTGS transfer into farmer bank account.',
      completed: order.escrowStatus === 'Payment Released to Farmer',
    },
  ];

  res.json({
    success: true,
    orderId: order.id,
    orderNumber: order.orderNumber,
    currentStatus: order.escrowStatus,
    escrowAmount: order.totalAmount,
    milestones,
  });
});

/**
 * POST /api/escrow/order/:orderId/advance
 * Progress escrow milestone:
 * Escrow Deposited -> Dispatched -> Quality Inspected -> Payment Released to Farmer
 */
router.post('/order/:orderId/advance', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  const order = dataStore.orders.find(
    (o) => o.id === req.params.orderId || o.orderNumber === req.params.orderId
  );

  if (!order) {
    res.status(404).json({ success: false, error: 'Order not found' });
    return;
  }

  let nextStatus: OrderEntity['escrowStatus'];

  if (order.escrowStatus === 'Escrow Deposited') {
    nextStatus = 'Dispatched';
  } else if (order.escrowStatus === 'Dispatched') {
    nextStatus = 'Quality Inspected';
  } else if (order.escrowStatus === 'Quality Inspected') {
    nextStatus = 'Payment Released to Farmer';
  } else {
    res.status(400).json({ success: false, error: 'Order is already fully completed and settled' });
    return;
  }

  order.escrowStatus = nextStatus;

  // Send status update notification
  dataStore.notifications.unshift({
    id: `notif-${Date.now()}`,
    userId: order.farmerId,
    title: `Order Milestone: ${nextStatus}`,
    subtitle: `Order #${order.orderNumber} for ${order.cropTitle} advanced to '${nextStatus}'.`,
    type: 'order',
    read: false,
    actionScreen: 'orders',
    createdAt: new Date().toISOString(),
  });

  res.json({
    success: true,
    message: `Escrow milestone updated to: ${nextStatus}`,
    order,
  });
});

export default router;
