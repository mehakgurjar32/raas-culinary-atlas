import { Router } from 'express';
import { authenticate, AuthenticatedRequest, optionalAuth } from '../middleware/auth';
import { aiRateLimiter } from '../middleware/rateLimit';
import { validateBody } from '../middleware/validate';
import { chatWithSwaad, getConversationById, listUserConversations } from '../services/swaadAiService';
import { asyncHandler } from '../utils/errors';
import { paramStr } from '../utils/slug';
import { swaadChatSchema } from '../validators/schemas';

const router = Router();

router.post(
  '/chat',
  aiRateLimiter,
  optionalAuth,
  validateBody(swaadChatSchema),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const data = await chatWithSwaad({
      ...req.body,
      userId: req.user ? String(req.user._id) : undefined,
    });
    res.json({ success: true, data });
  })
);

router.get(
  '/conversations',
  authenticate,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const data = await listUserConversations(String(req.user!._id));
    res.json({ success: true, data });
  })
);

router.get(
  '/conversations/:id',
  optionalAuth,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const data = await getConversationById(
      paramStr(req.params.id),
      req.user ? String(req.user._id) : undefined,
      req.query.sessionKey ? String(req.query.sessionKey) : undefined
    );
    res.json({ success: true, data });
  })
);

export default router;
