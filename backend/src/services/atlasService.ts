import { City, Dish, District, FoodStory, Ingredient, MenuItem, Restaurant, Source, State } from '../models';
import { AppError } from '../utils/errors';
import { getPagination } from '../utils/slug';

export async function listAllStates(filters: { region?: string; type?: string; search?: string }) {
  const match: Record<string, unknown> = {};
  if (filters.region && filters.region !== 'All') match.region = filters.region;
  if (filters.type && filters.type !== 'all') match.type = filters.type;
  if (filters.search) {
    match.$or = [
      { name: { $regex: filters.search, $options: 'i' } },
      { tagline: { $regex: filters.search, $options: 'i' } },
      { localIngredients: { $regex: filters.search, $options: 'i' } },
    ];
  }

  const states = await State.aggregate([
    { $match: match },
    {
      $lookup: {
        from: 'cities',
        localField: '_id',
        foreignField: 'state',
        as: 'cities',
      },
    },
    {
      $lookup: {
        from: 'dishes',
        localField: '_id',
        foreignField: 'state',
        as: 'dishes',
      },
    },
    {
      $addFields: {
        cityCount: { $size: '$cities' },
        dishCount: { $size: '$dishes' },
        featuredCities: {
          $slice: [
            {
              $map: {
                input: '$cities',
                as: 'c',
                in: { name: '$$c.name', slug: '$$c.slug' },
              },
            },
            4,
          ],
        },
      },
    },
    { $project: { cities: 0, dishes: 0 } },
    { $sort: { isFeatured: -1, name: 1 } },
  ]);

  return states;
}

export async function getStateDetailBySlug(slug: string) {
  const state = await State.findOne({ slug: slug.toLowerCase() }).lean();
  if (!state) throw new AppError('State or Union Territory not found', 404, 'NOT_FOUND');

  const [cities, districts, dishes, restaurants, stories] = await Promise.all([
    City.find({ state: state._id }).sort({ isFeatured: -1, name: 1 }).lean(),
    District.find({ state: state._id }).sort({ name: 1 }).lean(),
    Dish.find({ state: state._id }).sort({ isFeatured: -1, name: 1 }).limit(24).lean(),
    Restaurant.find({ state: state._id, isActive: true })
      .sort({ isFeatured: -1, averageRating: -1 })
      .limit(12)
      .lean(),
    FoodStory.find({ state: state._id, verificationStatus: 'approved' })
      .populate('sources', 'title authorOrOrigin epistemicCategory year')
      .limit(8)
      .lean(),
  ]);

  return { state, cities, districts, dishes, restaurants, stories };
}

export async function listCities(filters: {
  stateSlug?: string;
  isInternational?: boolean;
  featured?: boolean;
  search?: string;
  page?: number;
  limit?: number;
}) {
  const query: Record<string, unknown> = {};
  if (filters.stateSlug) query.stateSlug = filters.stateSlug.toLowerCase();
  if (typeof filters.isInternational === 'boolean') query.isInternational = filters.isInternational;
  if (filters.featured) query.isFeatured = true;
  if (filters.search) {
    query.$or = [
      { name: { $regex: filters.search, $options: 'i' } },
      { stateName: { $regex: filters.search, $options: 'i' } },
      { signatureFlavours: { $regex: filters.search, $options: 'i' } },
    ];
  }

  const { page, limit, skip } = getPagination({ page: filters.page, limit: filters.limit }, 24);
  const [cities, total] = await Promise.all([
    City.find(query).sort({ isFeatured: -1, contentMaturity: 1, name: 1 }).skip(skip).limit(limit).lean(),
    City.countDocuments(query),
  ]);

  return { cities, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
}

export async function getCityDetailBySlug(slug: string) {
  const city = await City.findOne({ slug: slug.toLowerCase() }).populate('state', 'name slug region type').lean();
  if (!city) throw new AppError('City not found', 404, 'NOT_FOUND');

  const [districts, dishes, restaurants, stories] = await Promise.all([
    District.find({ $or: [{ city: city._id }, ...(city.state ? [{ state: (city.state as { _id: unknown })._id }] : [])] })
      .limit(10)
      .lean(),
    Dish.find({
      $or: [{ city: city._id }, ...(city.state ? [{ state: (city.state as { _id: unknown })._id }] : [])],
    })
      .sort({ isFeatured: -1, name: 1 })
      .limit(20)
      .lean(),
    Restaurant.find({ city: city._id, isActive: true })
      .sort({ isFeatured: -1, averageRating: -1 })
      .limit(16)
      .lean(),
    FoodStory.find({
      $or: [{ city: city._id }, ...(city.state ? [{ state: (city.state as { _id: unknown })._id }] : [])],
      verificationStatus: 'approved',
    })
      .populate('sources', 'title authorOrOrigin epistemicCategory')
      .limit(6)
      .lean(),
  ]);

  return { city, districts, dishes, restaurants, stories };
}

export async function listDishes(filters: {
  category?: string;
  stateSlug?: string;
  citySlug?: string;
  dietary?: string;
  season?: string;
  festival?: string;
  endangered?: boolean;
  featured?: boolean;
  search?: string;
  page?: number;
  limit?: number;
}) {
  const query: Record<string, unknown> = {};
  if (filters.category && filters.category !== 'All') query.categories = filters.category;
  if (filters.dietary && filters.dietary !== 'All') query.dietaryClassification = filters.dietary;
  if (filters.season) query.seasonalAvailability = { $regex: filters.season, $options: 'i' };
  if (filters.festival) query.festivalAssociations = { $regex: filters.festival, $options: 'i' };
  if (filters.endangered) query.isEndangeredTradition = true;
  if (filters.featured) query.isFeatured = true;

  if (filters.stateSlug) {
    const st = await State.findOne({ slug: filters.stateSlug.toLowerCase() }).select('_id').lean();
    if (st) query.state = st._id;
  }
  if (filters.citySlug) {
    const ct = await City.findOne({ slug: filters.citySlug.toLowerCase() }).select('_id').lean();
    if (ct) query.city = ct._id;
  }
  if (filters.search) {
    query.$or = [
      { name: { $regex: filters.search, $options: 'i' } },
      { regionalName: { $regex: filters.search, $options: 'i' } },
      { alternateSpellings: { $regex: filters.search, $options: 'i' } },
      { stateName: { $regex: filters.search, $options: 'i' } },
      { cityName: { $regex: filters.search, $options: 'i' } },
      { ingredients: { $regex: filters.search, $options: 'i' } },
    ];
  }

  const { page, limit, skip } = getPagination({ page: filters.page, limit: filters.limit }, 18);
  const [dishes, total] = await Promise.all([
    Dish.find(query)
      .populate('state', 'name slug')
      .populate('city', 'name slug')
      .sort({ isFeatured: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Dish.countDocuments(query),
  ]);

  return { dishes, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
}

export async function getDishDetailBySlug(slug: string) {
  const dish = await Dish.findOne({ slug: slug.toLowerCase() })
    .populate('state', 'name slug region')
    .populate('city', 'name slug stateName')
    .populate('district', 'name slug')
    .populate('sources')
    .populate('ingredientRefs', 'name slug category originRegion imageUrl')
    .populate('relatedDishes', 'name slug regionalName stateName cityName images categories dietaryClassification')
    .lean();

  if (!dish) throw new AppError('Dish not found', 404, 'NOT_FOUND');

  const [stories, menuMatches] = await Promise.all([
    FoodStory.find({ dish: dish._id, verificationStatus: 'approved' })
      .populate('sources', 'title authorOrOrigin publicationOrArchive year epistemicCategory excerpt')
      .lean(),
    MenuItem.find({ dish: dish._id, isAvailable: true })
      .populate('restaurant', 'name slug cityName stateName averageRating priceTier photos deliveryAvailable pickupAvailable isSampleData verificationStatus')
      .lean(),
  ]);

  // Also include restaurants listing this dish as speciality if no direct menuItem exists
  const directRestaurantIds = new Set(menuMatches.map((m) => String((m.restaurant as { _id: unknown })?._id)));
  const extraRestaurants = await Restaurant.find({
    specialityDishes: dish._id,
    _id: { $nin: Array.from(directRestaurantIds) },
    isActive: true,
  })
    .select('name slug cityName stateName averageRating priceTier photos deliveryAvailable pickupAvailable isSampleData verificationStatus')
    .lean();

  return {
    dish,
    stories,
    servingRestaurants: menuMatches.map((m) => ({
      menuItemId: m._id,
      menuItemName: m.name,
      priceInr: m.priceInr,
      variations: m.variations,
      addOns: m.addOns,
      restaurant: m.restaurant,
    })),
    additionalRestaurants: extraRestaurants,
  };
}

export async function listFoodStories(filters: {
  storyType?: string;
  epistemic?: string;
  search?: string;
  page?: number;
  limit?: number;
}) {
  const query: Record<string, unknown> = { verificationStatus: 'approved' };
  if (filters.storyType && filters.storyType !== 'all') query.storyType = filters.storyType;
  if (filters.epistemic && filters.epistemic !== 'all') query.epistemicClassification = filters.epistemic;
  if (filters.search) {
    query.$or = [
      { title: { $regex: filters.search, $options: 'i' } },
      { subtitle: { $regex: filters.search, $options: 'i' } },
      { body: { $regex: filters.search, $options: 'i' } },
    ];
  }

  const { page, limit, skip } = getPagination({ page: filters.page, limit: filters.limit }, 12);
  const [stories, total] = await Promise.all([
    FoodStory.find(query)
      .populate('dish', 'name slug images')
      .populate('state', 'name slug')
      .populate('city', 'name slug')
      .populate('sources', 'title authorOrOrigin publicationOrArchive year epistemicCategory')
      .sort({ isFeatured: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    FoodStory.countDocuments(query),
  ]);

  return { stories, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
}

export async function listIngredients(filters: { category?: string; search?: string }) {
  const query: Record<string, unknown> = {};
  if (filters.category && filters.category !== 'All') query.category = filters.category;
  if (filters.search) {
    query.$or = [
      { name: { $regex: filters.search, $options: 'i' } },
      { originRegion: { $regex: filters.search, $options: 'i' } },
      { description: { $regex: filters.search, $options: 'i' } },
    ];
  }
  return Ingredient.find(query).populate('states', 'name slug').sort({ name: 1 }).lean();
}

export async function getIngredientBySlug(slug: string) {
  const ingredient = await Ingredient.findOne({ slug: slug.toLowerCase() })
    .populate('states', 'name slug region')
    .lean();
  if (!ingredient) throw new AppError('Ingredient not found', 404, 'NOT_FOUND');

  const dishes = await Dish.find({
    $or: [{ ingredientRefs: ingredient._id }, { ingredients: { $regex: ingredient.name, $options: 'i' } }],
  })
    .select('name slug regionalName stateName cityName images categories dietaryClassification')
    .limit(12)
    .lean();

  return { ingredient, dishes };
}

export async function getSeasonalRasoi(season?: string) {
  const month = new Date().getMonth() + 1;
  const inferredSeason =
    month >= 3 && month <= 5
      ? 'Summer'
      : month >= 6 && month <= 9
      ? 'Monsoon'
      : month >= 10 && month <= 11
      ? 'Autumn'
      : 'Winter';
  const activeSeason = season || inferredSeason;

  const [seasonalDishes, festivalDishes, seasonalIngredients] = await Promise.all([
    Dish.find({
      $or: [
        { seasonalAvailability: { $regex: activeSeason, $options: 'i' } },
        { categories: 'Seasonal Foods' },
      ],
    })
      .populate('state', 'name slug')
      .limit(16)
      .lean(),
    Dish.find({ categories: 'Festival Specialities' }).populate('state', 'name slug').limit(12).lean(),
    Ingredient.find({ seasonality: { $regex: activeSeason, $options: 'i' } }).limit(12).lean(),
  ]);

  return {
    activeSeason,
    inferredCurrentSeason: inferredSeason,
    seasonalDishes,
    festivalDishes,
    seasonalIngredients,
  };
}

export async function globalSearchSuggestions(q: string) {
  const term = q.trim();
  if (!term) return { states: [], cities: [], districts: [], dishes: [], restaurants: [], ingredients: [] };
  const rx = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');

  const [states, cities, districts, dishes, restaurants, ingredients] = await Promise.all([
    State.find({ $or: [{ name: rx }, { tagline: rx }] }).select('name slug region type').limit(5).lean(),
    City.find({ $or: [{ name: rx }, { stateName: rx }] }).select('name slug stateSlug stateName heroImage').limit(6).lean(),
    District.find({ $or: [{ name: rx }, { specialityDishes: rx }] }).select('name slug state').populate('state', 'name slug').limit(4).lean(),
    Dish.find({ $or: [{ name: rx }, { regionalName: rx }, { alternateSpellings: rx }] })
      .select('name slug regionalName stateName cityName images categories')
      .limit(6)
      .lean(),
    Restaurant.find({ $or: [{ name: rx }, { cuisines: rx }, { cityName: rx }], isActive: true })
      .select('name slug cityName stateName averageRating priceTier photos isSampleData')
      .limit(5)
      .lean(),
    Ingredient.find({ name: rx }).select('name slug category originRegion imageUrl').limit(4).lean(),
  ]);

  return { states, cities, districts, dishes, restaurants, ingredients };
}

export async function listVerifiedSources() {
  return Source.find({ verificationStatus: 'approved' }).sort({ year: -1, title: 1 }).lean();
}
