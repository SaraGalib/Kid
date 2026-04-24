// backend/src/routes/messages.js
import { Router } from 'express';
import { Message } from '../models/Message.js';
import { Community } from '../models/Community.js';

const router = Router();

// GET /api/messages/:communityId — load history (REST fallback, WS is primary)
router.get('/:communityId', async (req, res) => {
  const isMember = await Community.isMember(req.params.communityId, req.user.id);
  if (!isMember) return res.status(403).json({ error: 'NOT_MEMBER' });

  const messages = await Message.getHistory(req.params.communityId, 50);
  res.json({ messages });
});

export default router;
