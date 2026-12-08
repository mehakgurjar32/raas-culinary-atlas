import { Router } from 'express';
import { authenticate, AuthenticatedRequest } from '../middleware/auth';
import { requireRole } from '../middleware/rbac';
import {
  adminCreateCity,
  adminCreateDish,
  adminCreateOrReviewFoodStory,
  adminCreateSource,
  adminGetModerationQueues,
  adminListUsers,
  adminModerateCommunityPost,
  adminModerateReview,
  adminToggleMenuModeration,
  adminUpdateUserRole,
  adminVerifyContributor,
  adminVerifyRestaurant,
  getAdminStats,
} from '../services/adminService';
import { asyncHandler } from '../utils/errors';
import { paramStr } from '../utils/slug';

const router = Router();

router.use(authenticate, requireRole('admin'));

router.get(
  '/stats',
  asyncHandler(async (_req, res) => {
    const data = await getAdminStats();
    res.json({ success: true, data });
  })
);

router.get(
  '/queues',
  asyncHandler(async (_req, res) => {
    const data = await adminGetModerationQueues();
    res.json({ success: true, data });
  })
);

router.get(
  '/users',
  asyncHandler(async (_req, res) => {
    const data = await adminListUsers();
    res.json({ success: true, data });
  })
);

router.patch(
  '/users/:id',
  asyncHandler(async (req, res) => {
    const data = await adminUpdateUserRole(paramStr(req.params.id), req.body.role, req.body.isActive);
    res.json({ success: true, data });
  })
);

router.post(
  '/cities',
  asyncHandler(async (req, res) => {
    const data = await adminCreateCity(req.body);
    res.status(201).json({ success: true, data });
  })
);

router.post(
  '/dishes',
  asyncHandler(async (req, res) => {
    const data = await adminCreateDish(req.body);
    res.status(201).json({ success: true, data });
  })
);

router.post(
  '/sources',
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const data = await adminCreateSource(req.body, String(req.user!._id));
    res.status(201).json({ success: true, data });
  })
);

router.post(
  '/stories',
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const data = await adminCreateOrReviewFoodStory(String(req.user!._id), req.body);
    res.status(201).json({ success: true, data });
  })
);

router.patch(
  '/stories/:id',
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const data = await adminCreateOrReviewFoodStory(String(req.user!._id), {
      storyId: paramStr(req.params.id),
      verificationStatus: req.body.verificationStatus,
      reviewNotes: req.body.reviewNotes,
    });
    res.json({ success: true, data });
  })
);

router.patch(
  '/restaurants/:id/verify',
  asyncHandler(async (req, res) => {
    const data = await adminVerifyRestaurant(
      paramStr(req.params.id),
      req.body.verificationStatus,
      req.body.isFeatured
    );
    res.json({ success: true, data });
  })
);

router.patch(
  '/menu/:id/moderate',
  asyncHandler(async (req, res) => {
    const data = await adminToggleMenuModeration(paramStr(req.params.id), req.body.moderationStatus);
    res.json({ success: true, data });
  })
);

router.patch(
  '/posts/:id/moderate',
  asyncHandler(async (req, res) => {
    const data = await adminModerateCommunityPost(paramStr(req.params.id), req.body.moderationStatus);
    res.json({ success: true, data });
  })
);

router.patch(
  '/reviews/:id/moderate',
  asyncHandler(async (req, res) => {
    const data = await adminModerateReview(paramStr(req.params.id), req.body.moderationStatus);
    res.json({ success: true, data });
  })
);

router.patch(
  '/contributors/:id/verify',
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const data = await adminVerifyContributor(
      paramStr(req.params.id),
      Boolean(req.body.verified),
      String(req.user!._id)
    );
    res.json({ success: true, data });
  })
);

export default router;
