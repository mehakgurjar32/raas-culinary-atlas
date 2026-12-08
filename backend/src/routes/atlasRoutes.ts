import { Router } from 'express';
import {
  getCityDetailBySlug,
  getDishDetailBySlug,
  getIngredientBySlug,
  getSeasonalRasoi,
  getStateDetailBySlug,
  globalSearchSuggestions,
  listAllStates,
  listCities,
  listDishes,
  listFoodStories,
  listIngredients,
  listVerifiedSources,
} from '../services/atlasService';
import { asyncHandler } from '../utils/errors';
import { paramStr } from '../utils/slug';

const router = Router();

router.get(
  '/search',
  asyncHandler(async (req, res) => {
    const q = String(req.query.q || '');
    const data = await globalSearchSuggestions(q);
    res.json({ success: true, data });
  })
);

router.get(
  '/states',
  asyncHandler(async (req, res) => {
    const data = await listAllStates({
      region: req.query.region ? String(req.query.region) : undefined,
      type: req.query.type ? String(req.query.type) : undefined,
      search: req.query.search ? String(req.query.search) : undefined,
    });
    res.json({ success: true, data });
  })
);

router.get(
  '/states/:slug',
  asyncHandler(async (req, res) => {
    const data = await getStateDetailBySlug(paramStr(req.params.slug));
    res.json({ success: true, data });
  })
);

router.get(
  '/cities',
  asyncHandler(async (req, res) => {
    const data = await listCities({
      stateSlug: req.query.stateSlug ? String(req.query.stateSlug) : undefined,
      isInternational:
        req.query.isInternational === 'true'
          ? true
          : req.query.isInternational === 'false'
          ? false
          : undefined,
      featured: req.query.featured === 'true',
      search: req.query.search ? String(req.query.search) : undefined,
      page: Number(req.query.page || 1),
      limit: Number(req.query.limit || 24),
    });
    res.json({ success: true, data });
  })
);

router.get(
  '/cities/:slug',
  asyncHandler(async (req, res) => {
    const data = await getCityDetailBySlug(paramStr(req.params.slug));
    res.json({ success: true, data });
  })
);

router.get(
  '/dishes',
  asyncHandler(async (req, res) => {
    const data = await listDishes({
      category: req.query.category ? String(req.query.category) : undefined,
      stateSlug: req.query.stateSlug ? String(req.query.stateSlug) : undefined,
      citySlug: req.query.citySlug ? String(req.query.citySlug) : undefined,
      dietary: req.query.dietary ? String(req.query.dietary) : undefined,
      season: req.query.season ? String(req.query.season) : undefined,
      festival: req.query.festival ? String(req.query.festival) : undefined,
      endangered: req.query.endangered === 'true',
      featured: req.query.featured === 'true',
      search: req.query.search ? String(req.query.search) : undefined,
      page: Number(req.query.page || 1),
      limit: Number(req.query.limit || 18),
    });
    res.json({ success: true, data });
  })
);

router.get(
  '/dishes/:slug',
  asyncHandler(async (req, res) => {
    const data = await getDishDetailBySlug(paramStr(req.params.slug));
    res.json({ success: true, data });
  })
);

router.get(
  '/stories',
  asyncHandler(async (req, res) => {
    const data = await listFoodStories({
      storyType: req.query.storyType ? String(req.query.storyType) : undefined,
      epistemic: req.query.epistemic ? String(req.query.epistemic) : undefined,
      search: req.query.search ? String(req.query.search) : undefined,
      page: Number(req.query.page || 1),
      limit: Number(req.query.limit || 12),
    });
    res.json({ success: true, data });
  })
);

router.get(
  '/ingredients',
  asyncHandler(async (req, res) => {
    const data = await listIngredients({
      category: req.query.category ? String(req.query.category) : undefined,
      search: req.query.search ? String(req.query.search) : undefined,
    });
    res.json({ success: true, data });
  })
);

router.get(
  '/ingredients/:slug',
  asyncHandler(async (req, res) => {
    const data = await getIngredientBySlug(paramStr(req.params.slug));
    res.json({ success: true, data });
  })
);

router.get(
  '/seasonal',
  asyncHandler(async (req, res) => {
    const data = await getSeasonalRasoi(req.query.season ? String(req.query.season) : undefined);
    res.json({ success: true, data });
  })
);

router.get(
  '/sources',
  asyncHandler(async (_req, res) => {
    const data = await listVerifiedSources();
    res.json({ success: true, data });
  })
);

export default router;
