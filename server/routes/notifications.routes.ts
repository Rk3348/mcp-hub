import { Router, Response } from 'express';
import { dataStore } from '../services/dataStore';
import { authenticateToken, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

/**
 * GET /api/notifications
 * Get notification stream for current user
 */
router.get('/', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  if (!req.user) {
    res.status(401).json({ success: false, error: 'Unauthenticated' });
    return;
  }

  const userNotifs = dataStore.notifications.filter(
    (n) => n.userId === req.user?.id || n.userId === 'all'
  );

  const unreadCount = userNotifs.filter((n) => !n.read).length;

  res.json({
    success: true,
    total: userNotifs.length,
    unreadCount,
    notifications: userNotifs,
  });
});

/**
 * PATCH /api/notifications/:id/read
 * Mark notification as read
 */
router.patch('/:id/read', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  const notif = dataStore.notifications.find((n) => n.id === req.params.id);

  if (!notif) {
    res.status(404).json({ success: false, error: 'Notification not found' });
    return;
  }

  notif.read = true;

  res.json({
    success: true,
    message: 'Notification marked as read',
    notification: notif,
  });
});

/**
 * POST /api/notifications/mark-all-read
 * Mark all user notifications as read
 */
router.post('/mark-all-read', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  if (!req.user) {
    res.status(401).json({ success: false, error: 'Unauthenticated' });
    return;
  }

  dataStore.notifications.forEach((n) => {
    if (n.userId === req.user?.id) {
      n.read = true;
    }
  });

  res.json({
    success: true,
    message: 'All notifications marked as read',
  });
});

export default router;
