import { Router, Response } from 'express';
import { dataStore } from '../services/dataStore';
import { authenticateToken, requireRole, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

/**
 * GET /api/users
 * Admin-only: list all platform users
 */
router.get('/', authenticateToken, requireRole(['admin']), (req: AuthenticatedRequest, res: Response): void => {
  const sanitizedUsers = dataStore.users.map(({ passwordHash, ...rest }) => rest);
  res.json({
    success: true,
    total: sanitizedUsers.length,
    users: sanitizedUsers,
  });
});

/**
 * GET /api/users/:id
 * Get user by id
 */
router.get('/:id', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  const user = dataStore.users.find((u) => u.id === req.params.id);
  if (!user) {
    res.status(404).json({ success: false, error: 'User not found' });
    return;
  }

  const { passwordHash, ...sanitized } = user;
  res.json({
    success: true,
    user: sanitized,
  });
});

/**
 * PATCH /api/users/:id/verify
 * Admin-only: toggle user verification status
 */
router.patch('/:id/verify', authenticateToken, requireRole(['admin']), (req: AuthenticatedRequest, res: Response): void => {
  const user = dataStore.users.find((u) => u.id === req.params.id);
  if (!user) {
    res.status(404).json({ success: false, error: 'User not found' });
    return;
  }

  user.isVerified = req.body.isVerified !== undefined ? req.body.isVerified : !user.isVerified;

  res.json({
    success: true,
    message: `User verification updated to: ${user.isVerified}`,
    user: {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      isVerified: user.isVerified,
    },
  });
});

/**
 * PATCH /api/users/profile
 * Update authenticated user's profile info (avatarUrl, fullName, phone, etc.)
 */
router.patch('/profile', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  const user = req.user ? dataStore.users.find((u) => u.id === req.user?.id) : null;
  if (!user) {
    res.status(404).json({ success: false, error: 'User not found' });
    return;
  }

  const { fullName, phone, avatarUrl } = req.body;
  if (fullName !== undefined) user.fullName = fullName;
  if (phone !== undefined) user.phone = phone;
  if (avatarUrl !== undefined) user.avatarUrl = avatarUrl;

  // Also sync farmer profile if exists
  const farmer = dataStore.farmers.find((f) => f.userId === user?.id);
  if (farmer && fullName) farmer.fullName = fullName;

  const { passwordHash, ...sanitized } = user;
  res.json({
    success: true,
    message: 'Profile updated successfully',
    user: sanitized,
  });
});

export default router;
