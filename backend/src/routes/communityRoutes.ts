import { Router } from 'express';
import { authenticate, AuthenticatedRequest } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import {
  addPostComment,
  createCommunityPost,
  createCustomFoodTrail,
  getFoodTrailBySlug,
  getPassportForUser,
  listCommunityPosts,
  listFoodTrails,
  listPostComments,
  listVerifiedContributors,
  reportCommunityPost,
  toggleFollowUser,
  togglePostLike,
} from '../services/communityService';
import { asyncHandler } from '../utils/errors';
import { paramStr } from '../utils/slug';
import { communityPostSchema } from '../validators/schemas';

const router = Router();

// Food Trails
router.get(
  '/trails',
  asyncHandler(async (req, res) => {
    const data = await listFoodTrails({
      citySlug: req.query.citySlug ? String(req.query.citySlug) : undefined,
      travelMode: req.query.travelMode ? String(req.query.travelMode) : undefined,
      search: req.query.search ? String(req.query.search) : undefined,
    });
    res.json({ success: true, data });
  })
);

router.get(
  '/trails/:slug',
  asyncHandler(async (req, res) => {
    const data = await getFoodTrailBySlug(paramStr(req.params.slug));
    res.json({ success: true, data });
  })
);

router.post(
  '/trails',
  authenticate,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const data = await createCustomFoodTrail(String(req.user!._id), req.body);
    res.status(201).json({ success: true, data });
  })
);

// Food Passport
router.get(
  '/passport',
  authenticate,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const data = await getPassportForUser(String(req.user!._id));
    res.json({ success: true, data });
  })
);

// Contributors
router.get(
  '/contributors',
  asyncHandler(async (_req, res) => {
    const data = await listVerifiedContributors();
    res.json({ success: true, data });
  })
);

// Community Posts, Dadi Nani's Kitchen, Forgotten Flavours
router.get(
  '/posts',
  asyncHandler(async (req, res) => {
    const data = await listCommunityPosts({
      postType: req.query.postType ? String(req.query.postType) : undefined,
      search: req.query.search ? String(req.query.search) : undefined,
      page: Number(req.query.page || 1),
      limit: Number(req.query.limit || 15),
    });
    res.json({ success: true, data });
  })
);

router.post(
  '/posts',
  authenticate,
  validateBody(communityPostSchema),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const data = await createCommunityPost(String(req.user!._id), req.body);
    res.status(201).json({ success: true, data });
  })
);

router.post(
  '/posts/:id/like',
  authenticate,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const data = await togglePostLike(paramStr(req.params.id), String(req.user!._id));
    res.json({ success: true, data });
  })
);

router.get(
  '/posts/:id/comments',
  asyncHandler(async (req, res) => {
    const data = await listPostComments(paramStr(req.params.id));
    res.json({ success: true, data });
  })
);

router.post(
  '/posts/:id/comments',
  authenticate,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const data = await addPostComment(paramStr(req.params.id), String(req.user!._id), String(req.body.body || ''));
    res.status(201).json({ success: true, data });
  })
);

router.post(
  '/posts/:id/report',
  authenticate,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const data = await reportCommunityPost(
      paramStr(req.params.id),
      String(req.user!._id),
      String(req.body.reason || 'Inappropriate content')
    );
    res.json({ success: true, data });
  })
);

router.post(
  '/users/:targetId/follow',
  authenticate,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const data = await toggleFollowUser(String(req.user!._id), paramStr(req.params.targetId));
    res.json({ success: true, data });
  })
);

export default router;
