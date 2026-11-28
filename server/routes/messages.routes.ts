import { Router, Response } from 'express';
import { dataStore, MessageEntity } from '../services/dataStore';
import { authenticateToken, AuthenticatedRequest } from '../middleware/auth';

const router = Router();

/**
 * GET /api/messages
 * List conversation threads for current user
 */
router.get('/', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  if (!req.user) {
    res.status(401).json({ success: false, error: 'Unauthenticated' });
    return;
  }

  const userId = req.user.id;
  const userMessages = dataStore.messages.filter(
    (m) => m.senderId === userId || m.receiverId === userId
  );

  // Group by conversation
  const convMap = new Map<string, MessageEntity[]>();
  userMessages.forEach((m) => {
    if (!convMap.has(m.conversationId)) {
      convMap.set(m.conversationId, []);
    }
    convMap.get(m.conversationId)?.push(m);
  });

  const threads = Array.from(convMap.entries()).map(([convId, msgs]) => {
    const lastMsg = msgs[msgs.length - 1];
    return {
      conversationId: convId,
      lastMessage: lastMsg.text,
      lastMessageTime: lastMsg.createdAt,
      messageCount: msgs.length,
      unreadCount: msgs.filter((m) => m.receiverId === userId && !m.isRead).length,
    };
  });

  res.json({
    success: true,
    threads,
  });
});

/**
 * GET /api/messages/:conversationId
 * Get message history for a specific conversation
 */
router.get('/:conversationId', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  const { conversationId } = req.params;
  const msgs = dataStore.messages.filter((m) => m.conversationId === conversationId);

  // Mark unread as read for this user
  msgs.forEach((m) => {
    if (m.receiverId === req.user?.id) {
      m.isRead = true;
    }
  });

  res.json({
    success: true,
    conversationId,
    total: msgs.length,
    messages: msgs,
  });
});

/**
 * POST /api/messages
 * Send a message or structured negotiation deal card
 */
router.post('/', authenticateToken, (req: AuthenticatedRequest, res: Response): void => {
  if (!req.user) {
    res.status(401).json({ success: false, error: 'Unauthenticated' });
    return;
  }

  const { receiverId, text, isOfferCard, offerData, conversationId } = req.body;

  if (!text) {
    res.status(400).json({ success: false, error: 'Message text is required' });
    return;
  }

  const convId = conversationId || `conv-${req.user.id}-${receiverId || 'usr-farmer-1'}`;

  const newMsg: MessageEntity = {
    id: `msg-${Date.now()}`,
    conversationId: convId,
    senderId: req.user.id,
    senderName: req.user.fullName,
    senderRole: req.user.role,
    receiverId: receiverId || 'usr-farmer-1',
    text,
    isOfferCard: Boolean(isOfferCard),
    offerData: offerData || null,
    isRead: false,
    createdAt: new Date().toISOString(),
  };

  dataStore.messages.push(newMsg);

  // Notify receiver
  if (receiverId) {
    dataStore.notifications.unshift({
      id: `notif-${Date.now()}`,
      userId: receiverId,
      title: `New Message from ${req.user.fullName}`,
      subtitle: text.length > 60 ? `${text.slice(0, 57)}...` : text,
      type: 'message',
      read: false,
      actionScreen: 'chat',
      createdAt: new Date().toISOString(),
    });
  }

  res.status(201).json({
    success: true,
    message: newMsg,
  });
});

export default router;
