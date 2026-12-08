import { Types } from 'mongoose';
import { City, MenuItem, Order, Restaurant, Review } from '../models';
import { AppError } from '../utils/errors';
import { getPagination, slugify } from '../utils/slug';

export async function listRestaurants(filters: {
  citySlug?: string;
  stateSlug?: string;
  category?: string;
  priceTier?: string;
  minRating?: number;
  deliveryOnly?: boolean;
  pickupOnly?: boolean;
  isInternational?: boolean;
  search?: string;
  sortBy?: 'rating' | 'price_asc' | 'price_desc' | 'distance';
  lat?: number;
  lng?: number;
  radiusKm?: number;
  page?: number;
  limit?: number;
}) {
  const { page, limit, skip } = getPagination({ page: filters.page, limit: filters.limit }, 15);
  const match: Record<string, unknown> = { isActive: true, verificationStatus: { $ne: 'rejected' } };

  if (filters.citySlug) {
    const city = await City.findOne({ slug: filters.citySlug.toLowerCase() }).select('_id').lean();
    if (city) match.city = city._id;
  }
  if (typeof filters.isInternational === 'boolean') match.isInternational = filters.isInternational;
  if (filters.category && filters.category !== 'All') match.categories = filters.category;
  if (filters.priceTier && filters.priceTier !== 'All') match.priceTier = filters.priceTier;
  if (filters.minRating) match.averageRating = { $gte: Number(filters.minRating) };
  if (filters.deliveryOnly) match.deliveryAvailable = true;
  if (filters.pickupOnly) match.pickupAvailable = true;

  if (filters.search) {
    match.$or = [
      { name: { $regex: filters.search, $options: 'i' } },
      { cityName: { $regex: filters.search, $options: 'i' } },
      { stateName: { $regex: filters.search, $options: 'i' } },
      { cuisines: { $regex: filters.search, $options: 'i' } },
      { specialityDishNames: { $regex: filters.search, $options: 'i' } },
    ];
  }

  // Use MongoDB $geoNear aggregation when coordinates are provided
  if (typeof filters.lat === 'number' && typeof filters.lng === 'number' && !Number.isNaN(filters.lat) && !Number.isNaN(filters.lng)) {
    const maxDistanceMeters = (filters.radiusKm || 50) * 1000;
    const coords: [number, number] = [filters.lng, filters.lat];
    const pipeline = [
      {
        $geoNear: {
          near: { type: 'Point' as const, coordinates: coords },
          distanceField: 'distanceMeters',
          maxDistance: maxDistanceMeters,
          query: match,
          spherical: true,
        },
      },
      {
        $addFields: {
          distanceKm: { $round: [{ $divide: ['$distanceMeters', 1000] }, 2] },
        },
      },
    ];

    const [restaurants, countResult] = await Promise.all([
      Restaurant.aggregate([...pipeline, { $skip: skip }, { $limit: limit }]),
      Restaurant.aggregate([...pipeline, { $count: 'total' }]),
    ]);
    const total = countResult[0]?.total || 0;
    return { restaurants, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
  }

  const sort: Record<string, 1 | -1> =
    filters.sortBy === 'price_asc'
      ? { averageCostForTwo: 1 }
      : filters.sortBy === 'price_desc'
      ? { averageCostForTwo: -1 }
      : { isFeatured: -1, averageRating: -1 };

  const [restaurants, total] = await Promise.all([
    Restaurant.find(match).sort(sort).skip(skip).limit(limit).lean(),
    Restaurant.countDocuments(match),
  ]);

  return { restaurants, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
}

export async function getRestaurantBySlug(slug: string) {
  const restaurant = await Restaurant.findOne({ slug: slug.toLowerCase(), isActive: true })
    .populate('city', 'name slug stateName')
    .populate('state', 'name slug')
    .populate('specialityDishes', 'name slug regionalName images categories dietaryClassification')
    .lean();

  if (!restaurant) throw new AppError('Restaurant not found', 404, 'NOT_FOUND');

  const [menuItems, reviews] = await Promise.all([
    MenuItem.find({ restaurant: restaurant._id, moderationStatus: 'approved' })
      .populate('dish', 'name slug')
      .sort({ isSignature: -1, category: 1, name: 1 })
      .lean(),
    Review.find({ targetType: 'restaurant', targetId: restaurant._id, moderationStatus: 'approved' })
      .populate('user', 'name username avatarUrl')
      .sort({ createdAt: -1 })
      .limit(20)
      .lean(),
  ]);

  return { restaurant, menuItems, reviews };
}

export async function addReview(
  userId: string,
  input: {
    targetType: 'restaurant' | 'dish';
    targetId: string;
    orderId?: string;
    rating: number;
    title: string;
    comment: string;
    photos?: string[];
  }
) {
  let verifiedPurchase = false;
  if (input.targetType === 'restaurant') {
    const delivered = await Order.exists({
      user: userId,
      restaurant: input.targetId,
      status: 'delivered',
    });
    verifiedPurchase = Boolean(delivered);
  }

  const review = await Review.create({
    user: userId,
    targetType: input.targetType,
    targetId: new Types.ObjectId(input.targetId),
    order: input.orderId ? new Types.ObjectId(input.orderId) : undefined,
    rating: input.rating,
    title: input.title,
    comment: input.comment,
    photos: input.photos || [],
    verifiedPurchase,
    moderationStatus: 'approved',
  });

  if (input.targetType === 'restaurant') {
    const stats = await Review.aggregate([
      {
        $match: {
          targetType: 'restaurant',
          targetId: new Types.ObjectId(input.targetId),
          moderationStatus: 'approved',
        },
      },
      { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
    ]);
    if (stats[0]) {
      await Restaurant.findByIdAndUpdate(input.targetId, {
        averageRating: Number(stats[0].avg.toFixed(1)),
        reviewCount: stats[0].count,
      });
    }
  }

  return review;
}

// Restaurant Owner Dashboard Services
export async function listOwnerRestaurants(ownerId: string) {
  const restaurants = await Restaurant.find({ owner: ownerId }).populate('city', 'name slug stateName').lean();
  const restaurantIds = restaurants.map((r) => r._id);
  const [menuItems, orders, revenueAgg] = await Promise.all([
    MenuItem.find({ restaurant: { $in: restaurantIds } }).sort({ createdAt: -1 }).lean(),
    Order.find({ restaurant: { $in: restaurantIds } })
      .populate('user', 'name username email')
      .sort({ createdAt: -1 })
      .limit(50)
      .lean(),
    Order.aggregate([
      { $match: { restaurant: { $in: restaurantIds }, status: { $ne: 'cancelled' } } },
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalRevenueInr: { $sum: '$pricing.totalInr' },
        },
      },
    ]),
  ]);

  return {
    restaurants,
    menuItems,
    orders,
    stats: {
      totalOrders: revenueAgg[0]?.totalOrders || 0,
      totalRevenueInr: revenueAgg[0]?.totalRevenueInr || 0,
      menuCount: menuItems.length,
    },
  };
}

export async function registerOwnerRestaurant(
  ownerId: string,
  data: {
    name: string;
    description: string;
    heritageStory?: string;
    establishedYear?: number;
    categories: string[];
    cuisines: string[];
    photos?: string[];
    address: string;
    landmark?: string;
    cityId: string;
    coordinates?: [number, number];
    priceTier: '₹' | '₹₹' | '₹₹₹' | '₹₹₹₹';
    averageCostForTwo: number;
    deliveryAvailable: boolean;
    deliveryRadiusKm: number;
    deliveryFeeInr: number;
    pickupAvailable: boolean;
    estimatedPrepMinutes: number;
    websiteUrl?: string;
  }
) {
  const city = await City.findById(data.cityId).lean();
  if (!city) throw new AppError('Selected city does not exist', 404, 'CITY_NOT_FOUND');

  const baseSlug = slugify(`${data.name}-${city.name}`);
  const uniqueSuffix = Math.floor(100 + Math.random() * 900);
  const exists = await Restaurant.exists({ slug: baseSlug });
  const slug = exists ? `${baseSlug}-${uniqueSuffix}` : baseSlug;

  return Restaurant.create({
    name: data.name,
    slug,
    owner: ownerId,
    description: data.description,
    heritageStory: data.heritageStory || '',
    establishedYear: data.establishedYear,
    categories: data.categories,
    cuisines: data.cuisines,
    photos: data.photos?.length ? data.photos : [city.heroImage],
    address: data.address,
    landmark: data.landmark,
    city: city._id,
    cityName: city.name,
    state: city.state,
    stateName: city.stateName,
    country: city.country,
    isInternational: city.isInternational,
    location: {
      type: 'Point',
      coordinates: data.coordinates || city.location.coordinates,
    },
    priceTier: data.priceTier,
    averageCostForTwo: data.averageCostForTwo,
    deliveryAvailable: data.deliveryAvailable,
    deliveryRadiusKm: data.deliveryAvailable ? data.deliveryRadiusKm : 0,
    deliveryFeeInr: data.deliveryAvailable ? data.deliveryFeeInr : 0,
    pickupAvailable: data.pickupAvailable,
    estimatedPrepMinutes: data.estimatedPrepMinutes,
    websiteUrl: data.websiteUrl || undefined,
    verificationStatus: 'pending',
    isSampleData: false,
    isActive: true,
  });
}

export async function addOwnerMenuItem(
  ownerId: string,
  role: string,
  restaurantId: string,
  data: {
    name: string;
    regionalName?: string;
    description: string;
    category: string;
    priceInr: number;
    dishId?: string;
    imageUrl?: string;
    dietaryType: string;
    spiceLevel: string;
    variations: { name: string; priceDeltaInr: number }[];
    addOns: { name: string; priceInr: number }[];
    isSignature?: boolean;
    isAvailable?: boolean;
    preparationMinutes?: number;
  }
) {
  const restaurant = await Restaurant.findById(restaurantId);
  if (!restaurant) throw new AppError('Restaurant not found', 404, 'NOT_FOUND');
  if (role !== 'admin' && String(restaurant.owner) !== ownerId) {
    throw new AppError('You do not own this restaurant', 403, 'FORBIDDEN');
  }

  return MenuItem.create({
    restaurant: restaurant._id,
    dish: data.dishId ? new Types.ObjectId(data.dishId) : undefined,
    name: data.name,
    regionalName: data.regionalName,
    description: data.description,
    category: data.category,
    priceInr: data.priceInr,
    imageUrl: data.imageUrl,
    dietaryType: data.dietaryType,
    spiceLevel: data.spiceLevel,
    variations: data.variations,
    addOns: data.addOns,
    isSignature: Boolean(data.isSignature),
    isAvailable: data.isAvailable ?? true,
    preparationMinutes: data.preparationMinutes ?? 20,
    isSampleData: restaurant.isSampleData,
  });
}

export async function updateOwnerMenuItem(
  ownerId: string,
  role: string,
  menuItemId: string,
  updates: Record<string, unknown>
) {
  const item = await MenuItem.findById(menuItemId).populate('restaurant', 'owner');
  if (!item) throw new AppError('Menu item not found', 404, 'NOT_FOUND');
  const ownerRef = (item.restaurant as { owner?: Types.ObjectId })?.owner;
  if (role !== 'admin' && String(ownerRef) !== ownerId) {
    throw new AppError('You do not have permission to edit this menu item', 403, 'FORBIDDEN');
  }

  Object.assign(item, updates);
  await item.save();
  return item;
}
