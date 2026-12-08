import { Router } from 'express';
import { authenticate, AuthenticatedRequest } from '../middleware/auth';
import { requireRole } from '../middleware/rbac';
import { validateBody } from '../middleware/validate';
import {
  addOwnerMenuItem,
  addReview,
  getRestaurantBySlug,
  listOwnerRestaurants,
  listRestaurants,
  registerOwnerRestaurant,
  updateOwnerMenuItem,
} from '../services/restaurantService';
import { asyncHandler } from '../utils/errors';
import { paramStr } from '../utils/slug';
import { menuItemCreateSchema, restaurantCreateSchema, reviewCreateSchema } from '../validators/schemas';

const router = Router();

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const data = await listRestaurants({
      citySlug: req.query.citySlug ? String(req.query.citySlug) : undefined,
      stateSlug: req.query.stateSlug ? String(req.query.stateSlug) : undefined,
      category: req.query.category ? String(req.query.category) : undefined,
      priceTier: req.query.priceTier ? String(req.query.priceTier) : undefined,
      minRating: req.query.minRating ? Number(req.query.minRating) : undefined,
      deliveryOnly: req.query.deliveryOnly === 'true',
      pickupOnly: req.query.pickupOnly === 'true',
      isInternational:
        req.query.isInternational === 'true'
          ? true
          : req.query.isInternational === 'false'
          ? false
          : undefined,
      search: req.query.search ? String(req.query.search) : undefined,
      sortBy: (req.query.sortBy as 'rating' | 'price_asc' | 'price_desc' | 'distance') || 'rating',
      lat: req.query.lat ? Number(req.query.lat) : undefined,
      lng: req.query.lng ? Number(req.query.lng) : undefined,
      radiusKm: req.query.radiusKm ? Number(req.query.radiusKm) : undefined,
      page: Number(req.query.page || 1),
      limit: Number(req.query.limit || 15),
    });
    res.json({ success: true, data });
  })
);

// Owner Dashboard endpoints (must precede /:slug)
router.get(
  '/owner/dashboard',
  authenticate,
  requireRole('restaurant_owner', 'admin'),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const data = await listOwnerRestaurants(String(req.user!._id));
    res.json({ success: true, data });
  })
);

router.post(
  '/owner/register',
  authenticate,
  requireRole('restaurant_owner', 'admin'),
  validateBody(restaurantCreateSchema),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const restaurant = await registerOwnerRestaurant(String(req.user!._id), req.body);
    res.status(201).json({ success: true, data: restaurant });
  })
);

router.post(
  '/owner/:restaurantId/menu',
  authenticate,
  requireRole('restaurant_owner', 'admin'),
  validateBody(menuItemCreateSchema),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const item = await addOwnerMenuItem(
      String(req.user!._id),
      req.user!.role,
      paramStr(req.params.restaurantId),
      req.body
    );
    res.status(201).json({ success: true, data: item });
  })
);

router.patch(
  '/owner/menu/:menuItemId',
  authenticate,
  requireRole('restaurant_owner', 'admin'),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const item = await updateOwnerMenuItem(
      String(req.user!._id),
      req.user!.role,
      paramStr(req.params.menuItemId),
      req.body
    );
    res.json({ success: true, data: item });
  })
);

router.post(
  '/reviews',
  authenticate,
  validateBody(reviewCreateSchema),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const review = await addReview(String(req.user!._id), req.body);
    res.status(201).json({ success: true, data: review });
  })
);

router.get(
  '/:slug',
  asyncHandler(async (req, res) => {
    const data = await getRestaurantBySlug(paramStr(req.params.slug));
    res.json({ success: true, data });
  })
);

export default router;
