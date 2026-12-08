import { Router } from 'express';
import { authenticate, AuthenticatedRequest } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import {
  createUserAddress,
  deleteUserAddress,
  getUserProfileBundle,
  listNotifications,
  listUserAddresses,
  markNotificationsRead,
  recordExplorationAndStamp,
  toggleSavedItem,
  updateUserProfile,
} from '../services/userService';
import { asyncHandler } from '../utils/errors';
import { paramStr } from '../utils/slug';
import { addressSchema, savedItemToggleSchema, updateProfileSchema } from '../validators/schemas';

const router = Router();

router.use(authenticate);

router.get(
  '/profile',
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const bundle = await getUserProfileBundle(String(req.user!._id));
    res.json({ success: true, data: bundle });
  })
);

router.patch(
  '/profile',
  validateBody(updateProfileSchema),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const user = await updateUserProfile(String(req.user!._id), req.body);
    res.json({ success: true, data: user });
  })
);

router.get(
  '/addresses',
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const addresses = await listUserAddresses(String(req.user!._id));
    res.json({ success: true, data: addresses });
  })
);

router.post(
  '/addresses',
  validateBody(addressSchema),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const created = await createUserAddress(String(req.user!._id), req.body);
    res.status(201).json({ success: true, data: created });
  })
);

router.delete(
  '/addresses/:id',
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const data = await deleteUserAddress(String(req.user!._id), paramStr(req.params.id));
    res.json({ success: true, data });
  })
);

router.post(
  '/saved',
  validateBody(savedItemToggleSchema),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const data = await toggleSavedItem(
      String(req.user!._id),
      req.body.targetType,
      req.body.targetId,
      req.body.note
    );
    res.json({ success: true, data });
  })
);

router.post(
  '/explore-visit',
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const data = await recordExplorationAndStamp(String(req.user!._id), req.body);
    res.json({ success: true, data });
  })
);

router.get(
  '/notifications',
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const data = await listNotifications(String(req.user!._id));
    res.json({ success: true, data });
  })
);

router.patch(
  '/notifications/read',
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const data = await markNotificationsRead(String(req.user!._id), req.body.notificationId);
    res.json({ success: true, data });
  })
);

export default router;
