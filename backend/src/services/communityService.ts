import { Types } from 'mongoose';
import { City, Comment, CommunityPost, Contributor, Dish, FoodPassport, FoodTrail, User } from '../models';
import { AppError } from '../utils/errors';
import { getPagination, slugify } from '../utils/slug';

export async function listFoodTrails(filters: { citySlug?: string; travelMode?: string; search?: string }) {
  const query: Record<string, unknown> = { isPublic: true };
  if (filters.travelMode && filters.travelMode !== 'all') query.travelMode = filters.travelMode;
  if (filters.citySlug) {
    const city = await City.findOne({ slug: filters.citySlug.toLowerCase() }).select('_id').lean();
    if (city) query.city = city._id;
  }
  if (filters.search) {
    query.$or = [
      { title: { $regex: filters.search, $options: 'i' } },
      { cityName: { $regex: filters.search, $options: 'i' } },
      { description: { $regex: filters.search, $options: 'i' } },
    ];
  }

  return FoodTrail.find(query)
    .populate('city', 'name slug stateName')
    .populate('stops.restaurant', 'name slug averageRating priceTier')
    .populate('stops.recommendedDish', 'name slug images')
    .sort({ isCurated: -1, savedCount: -1 })
    .lean();
}

export async function getFoodTrailBySlug(slug: string) {
  const trail = await FoodTrail.findOne({ slug: slug.toLowerCase() })
    .populate('city', 'name slug stateName location')
    .populate('stops.restaurant', 'name slug address averageRating priceTier photos isSampleData')
    .populate('stops.recommendedDish', 'name slug regionalName images')
    .populate('createdBy', 'name username')
    .lean();
  if (!trail) throw new AppError('Food trail not found', 404, 'NOT_FOUND');
  return trail;
}

export async function createCustomFoodTrail(
  userId: string,
  input: {
    title: string;
    subtitle?: string;
    description: string;
    cityId: string;
    travelMode: 'walking' | 'driving' | 'mixed';
    durationHours: number;
    distanceKm: number;
    estimatedBudgetInr: number;
    bestTimeOfDay: 'Morning' | 'Afternoon' | 'Evening' | 'Full Day';
    stops: {
      title: string;
      stopType?: 'restaurant' | 'landmark' | 'market';
      restaurantId?: string;
      recommendedDishName: string;
      notes: string;
      durationMinutes?: number;
      coordinates?: [number, number];
    }[];
  }
) {
  const city = await City.findById(input.cityId).lean();
  if (!city) throw new AppError('City not found', 404, 'NOT_FOUND');

  const slug = `${slugify(input.title)}-${Date.now().toString().slice(-4)}`;
  return FoodTrail.create({
    title: input.title,
    slug,
    subtitle: input.subtitle || `Custom trail through ${city.name}`,
    description: input.description,
    city: city._id,
    cityName: city.name,
    stateName: city.stateName,
    travelMode: input.travelMode,
    durationHours: input.durationHours,
    distanceKm: input.distanceKm,
    estimatedBudgetInr: input.estimatedBudgetInr,
    bestTimeOfDay: input.bestTimeOfDay,
    stops: input.stops.map((s, idx) => ({
      orderIndex: idx + 1,
      title: s.title,
      stopType: s.stopType || 'restaurant',
      restaurant: s.restaurantId ? new Types.ObjectId(s.restaurantId) : undefined,
      recommendedDishName: s.recommendedDishName,
      notes: s.notes,
      durationMinutes: s.durationMinutes || 35,
      location: {
        type: 'Point',
        coordinates: s.coordinates || city.location.coordinates,
      },
    })),
    heroImage: city.heroImage,
    createdBy: userId,
    isCurated: false,
    isPublic: true,
    isSampleData: false,
  });
}

export async function getPassportForUser(userId: string) {
  const existing = await FoodPassport.findOne({ user: userId })
    .populate('visitedStates', 'name slug region')
    .populate('visitedCities', 'name slug stateName heroImage')
    .populate('dishesTried', 'name slug stateName images')
    .populate('completedTrails', 'title slug cityName')
    .lean();

  if (existing) return existing;

  const created = await FoodPassport.create({
    user: userId,
    passportNumber: `RAAS-${userId.slice(-6).toUpperCase()}`,
    stamps: [
      {
        stampCode: 'WELCOME-RAAS',
        title: 'Voyager Enrolled',
        subtitle: 'Entered the Culinary Atlas of India',
        regionName: 'India',
        stampType: 'milestone',
        motif: 'jharokha',
        earnedAt: new Date(),
      },
    ],
  });
  return created.toObject();
}

export async function listCommunityPosts(filters: { postType?: string; search?: string; page?: number; limit?: number }) {
  const query: Record<string, unknown> = { moderationStatus: 'approved' };
  if (filters.postType && filters.postType !== 'all') query.postType = filters.postType;
  if (filters.search) {
    query.$or = [
      { title: { $regex: filters.search, $options: 'i' } },
      { body: { $regex: filters.search, $options: 'i' } },
      { regionName: { $regex: filters.search, $options: 'i' } },
    ];
  }

  const { page, limit, skip } = getPagination({ page: filters.page, limit: filters.limit }, 15);
  const [posts, total] = await Promise.all([
    CommunityPost.find(query)
      .populate('author', 'name username avatarUrl role')
      .populate('city', 'name slug stateName')
      .populate('state', 'name slug')
      .populate('dish', 'name slug')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    CommunityPost.countDocuments(query),
  ]);

  return { posts, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
}

export async function createCommunityPost(
  userId: string,
  input: {
    postType: 'food_diary' | 'dadi_nani_kitchen' | 'forgotten_flavour' | 'travel_note';
    title: string;
    body: string;
    familyAttribution?: string;
    regionName?: string;
    cityId?: string;
    stateId?: string;
    dishId?: string;
    ingredientsList?: string[];
    cookingSteps?: string[];
    photos?: string[];
    videoUrl?: string;
  }
) {
  const post = await CommunityPost.create({
    author: userId,
    postType: input.postType,
    title: input.title,
    body: input.body,
    familyAttribution: input.familyAttribution,
    regionName: input.regionName,
    city: input.cityId ? new Types.ObjectId(input.cityId) : undefined,
    state: input.stateId ? new Types.ObjectId(input.stateId) : undefined,
    dish: input.dishId ? new Types.ObjectId(input.dishId) : undefined,
    ingredientsList: input.ingredientsList || [],
    cookingSteps: input.cookingSteps || [],
    photos: input.photos || [],
    videoUrl: input.videoUrl,
    moderationStatus: 'approved',
    isSampleData: false,
  });

  await Contributor.findOneAndUpdate({ user: userId }, { $inc: { contributionsCount: 1 } });
  return post.populate('author', 'name username avatarUrl role');
}

export async function togglePostLike(postId: string, userId: string) {
  const post = await CommunityPost.findById(postId);
  if (!post) throw new AppError('Post not found', 404, 'NOT_FOUND');

  const already = post.likes.some((id) => String(id) === userId);
  if (already) {
    post.likes = post.likes.filter((id) => String(id) !== userId);
  } else {
    post.likes.push(new Types.ObjectId(userId));
  }
  await post.save();
  return { liked: !already, likesCount: post.likes.length };
}

export async function listPostComments(postId: string) {
  return Comment.find({ post: postId, moderationStatus: 'approved' })
    .populate('author', 'name username avatarUrl')
    .sort({ createdAt: 1 })
    .lean();
}

export async function addPostComment(postId: string, userId: string, body: string) {
  const post = await CommunityPost.findById(postId);
  if (!post) throw new AppError('Post not found', 404, 'NOT_FOUND');

  const comment = await Comment.create({
    post: post._id,
    author: userId,
    body,
    moderationStatus: 'approved',
  });
  post.commentsCount += 1;
  await post.save();
  return comment.populate('author', 'name username avatarUrl');
}

export async function reportCommunityPost(postId: string, userId: string, reason: string) {
  const post = await CommunityPost.findById(postId);
  if (!post) throw new AppError('Post not found', 404, 'NOT_FOUND');

  post.reports.push({ user: new Types.ObjectId(userId), reason, reportedAt: new Date() });
  if (post.reports.length >= 3) {
    post.moderationStatus = 'flagged';
  }
  await post.save();
  return { reported: true };
}

export async function toggleFollowUser(actorId: string, targetUserId: string) {
  if (actorId === targetUserId) throw new AppError('Cannot follow yourself', 400, 'BAD_REQUEST');
  const actor = await User.findById(actorId);
  if (!actor) throw new AppError('User not found', 404, 'NOT_FOUND');

  const already = actor.following.some((id) => String(id) === targetUserId);
  if (already) {
    actor.following = actor.following.filter((id) => String(id) !== targetUserId);
  } else {
    actor.following.push(new Types.ObjectId(targetUserId));
  }
  await actor.save();
  return { following: !already, followingCount: actor.following.length };
}

export async function listVerifiedContributors() {
  return Contributor.find()
    .populate('user', 'name username avatarUrl bio')
    .sort({ verified: -1, contributionsCount: -1 })
    .lean();
}
