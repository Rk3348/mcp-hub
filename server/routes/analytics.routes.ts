import { Router, Response } from 'express';
import { dataStore } from '../services/dataStore';
import { authenticateToken, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

/**
 * GET /api/analytics/farmer
 * Farmer yield, revenue trajectory, and top performing crops
 */
router.get('/farmer', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  const farmerOrders = dataStore.orders.filter((o) => o.farmerId === req.user?.id || req.user?.role === 'admin');
  const settledOrders = farmerOrders.filter((o) => o.escrowStatus === 'Payment Released to Farmer');

  const totalRevenue = settledOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const totalVolumeSoldKg = settledOrders.reduce((sum, o) => sum + o.quantity, 0);

  // Crop revenue breakdown
  const cropMap = new Map<string, { revenue: number; volume: number; trades: number }>();
  farmerOrders.forEach((o) => {
    const existing = cropMap.get(o.cropTitle) || { revenue: 0, volume: 0, trades: 0 };
    cropMap.set(o.cropTitle, {
      revenue: existing.revenue + o.totalAmount,
      volume: existing.volume + o.quantity,
      trades: existing.trades + 1,
    });
  });

  const cropBreakdown = Array.from(cropMap.entries()).map(([cropTitle, data]) => ({
    cropTitle,
    ...data,
  }));

  // Revenue 30d trajectory simulation
  const revenueHistory = [
    { date: 'Aug 01', revenue: 18000, volumeKg: 600 },
    { date: 'Aug 07', revenue: 32000, volumeKg: 1100 },
    { date: 'Aug 14', revenue: 48000, volumeKg: 1700 },
    { date: 'Aug 21', revenue: 74000, volumeKg: 2400 },
    { date: 'Aug 28', revenue: 94000, volumeKg: 3200 },
  ];

  res.json({
    success: true,
    totalRevenue,
    totalVolumeSoldKg,
    completedTrades: settledOrders.length,
    activeProtectedTrades: farmerOrders.length - settledOrders.length,
    cropBreakdown,
    revenueHistory,
    mandiPriceRealizationRate: '+14.2% over local middleman baseline',
  });
});

/**
 * GET /api/analytics/mandi
 * Platform-wide and APMC mandi trade volume analytics
 */
router.get('/mandi', (req, res: Response): void => {
  const totalTrades = dataStore.orders.length;
  const totalVolumeKg = dataStore.orders.reduce((sum, o) => sum + o.quantity, 0);
  const totalTradeValue = dataStore.orders.reduce((sum, o) => sum + o.totalAmount, 0);
  const totalEscrowSecured = dataStore.orders
    .filter((o) => o.escrowStatus !== 'Payment Released to Farmer')
    .reduce((sum, o) => sum + o.totalAmount, 0);

  res.json({
    success: true,
    platform: 'MCP Hub APMC Maharashtra Network',
    activeFarmers: dataStore.farmers.length,
    activeBuyers: dataStore.buyers.length,
    activeListings: dataStore.crops.filter((c) => c.isActive).length,
    totalTrades,
    totalVolumeMetricTonnes: Number((totalVolumeKg / 1000).toFixed(2)),
    totalTradeValueRupees: totalTradeValue,
    activeEscrowSecuredRupees: totalEscrowSecured,
    apmcHubsCovered: ['Nashik', 'Lasalgaon', 'Pimpalgaon', 'Pune', 'Solapur', 'Latur', 'Mumbai Vashi'],
  });
});

/**
 * GET /api/analytics/buyer
 * Buyer procurement analytics
 */
router.get('/buyer', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  const buyerOrders = dataStore.orders.filter((o) => o.buyerId === req.user?.id || req.user?.role === 'admin');
  const totalProcuredAmount = buyerOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const totalProcuredVolumeKg = buyerOrders.reduce((sum, o) => sum + o.quantity, 0);

  res.json({
    success: true,
    totalProcuredAmount,
    totalProcuredVolumeTonnes: Number((totalProcuredVolumeKg / 1000).toFixed(2)),
    activeEscrowCommitments: buyerOrders
      .filter((o) => o.escrowStatus !== 'Payment Released to Farmer')
      .reduce((sum, o) => sum + o.totalAmount, 0),
    fulfillmentRatePercent: 98.4,
  });
});

export default router;
