import { Types } from 'mongoose';
import {
  City,
  CommunityPost,
  Contributor,
  Dish,
  FoodStory,
  MenuItem,
  Order,
  Restaurant,
  Review,
  Source,
  State,
  User,
} from '../models';
import { AppError } from '../utils/errors';
import { slugify } from '../utils/slug';

export async function getAdminStats() {
  const [
    usersCount,
    statesCount,
    citiesCount,
    dishesCount,
    restaurantsCount,
    pendingRestaurantsCount,
    storiesCount,
    pendingStoriesCount,
    ordersCount,
    flaggedPostsCount,
    revenueAgg,
  ] = await Promise.all([
    User.countDocuments(),
    State.countDocuments(),
    City.countDocuments(),
    Dish.countDocuments(),
    Restaurant.countDocuments(),
    Restaurant.countDocuments({ verificationStatus: 'pending' }),
    FoodStory.countDocuments(),
    FoodStory.countDocuments({ verificationStatus: 'pending' }),
    Order.countDocuments(),
    CommunityPost.countDocuments({ moderationStatus: { $in: ['pending', 'flagged'] } }),
    Order.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $group: { _id: null, total: { $sum: '$pricing.totalInr' } } },
    ]),
  ]);

  return {
    usersCount,
    statesCount,
    citiesCount,
    dishesCount,
    restaurantsCount,
    pendingRestaurantsCount,
    storiesCount,
    pendingStoriesCount,
    ordersCount,
    flaggedPostsCount,
    grossOrderVolumeInr: revenueAgg[0]?.total || 0,
  };
}

export async function adminListUsers() {
  return User.find().select('-passwordHash').sort({ createdAt: -1 }).limit(100).lean();
}

export async function adminUpdateUserRole(userId: string, role: string, isActive?: boolean) {
  const updates: Record<string, unknown> = { role };
  if (typeof isActive === 'boolean') updates.isActive = isActive;
  const user = await User.findByIdAndUpdate(userId, { $set: updates }, { new: true });
  if (!user) throw new AppError('User not found', 404, 'NOT_FOUND');
  return user;
}

export async function adminCreateCity(input: {
  name: string;
  nativeName?: string;
  stateId: string;
  tagline: string;
  introduction: string;
  culinaryHeritage: string;
  signatureFlavours: string[];
  streetFoodHubs?: string[];
  coordinates?: [number, number];
  heroImage: string;
  contentMaturity?: 'curated' | 'developing';
  isFeatured?: boolean;
}) {
  const state = await State.findById(input.stateId);
  if (!state) throw new AppError('State not found', 404, 'NOT_FOUND');

  const slug = slugify(input.name);
  return City.create({
    name: input.name,
    nativeName: input.nativeName,
    slug,
    state: state._id,
    stateSlug: state.slug,
    stateName: state.name,
    country: 'India',
    isInternational: false,
    location: { type: 'Point', coordinates: input.coordinates || state.coordinates },
    tagline: input.tagline,
    introduction: input.introduction,
    culinaryHeritage: input.culinaryHeritage,
    signatureFlavours: input.signatureFlavours,
    streetFoodHubs: input.streetFoodHubs || [],
    heroImage: input.heroImage,
    contentMaturity: input.contentMaturity || 'curated',
    isFeatured: Boolean(input.isFeatured),
    isSampleData: false,
  });
}

export async function adminCreateDish(input: {
  name: string;
  regionalName?: string;
  stateId: string;
  cityId?: string;
  categories: string[];
  description: string;
  ingredients: string[];
  preparationMethod: string[];
  culturalSignificance: string;
  historicalBackground: string;
  originAndTraditions: string;
  dietaryClassification: string;
  images: string[];
  isFeatured?: boolean;
  isEndangeredTradition?: boolean;
}) {
  const state = await State.findById(input.stateId);
  if (!state) throw new AppError('State not found', 404, 'NOT_FOUND');
  const city = input.cityId ? await City.findById(input.cityId) : null;

  return Dish.create({
    name: input.name,
    regionalName: input.regionalName,
    slug: slugify(`${input.name}-${state.slug}`),
    state: state._id,
    stateName: state.name,
    city: city?._id,
    cityName: city?.name,
    categories: input.categories,
    description: input.description,
    ingredients: input.ingredients,
    preparationMethod: input.preparationMethod,
    culturalSignificance: input.culturalSignificance,
    historicalBackground: input.historicalBackground,
    originAndTraditions: input.originAndTraditions,
    dietaryClassification: input.dietaryClassification,
    images: input.images,
    isFeatured: Boolean(input.isFeatured),
    isEndangeredTradition: Boolean(input.isEndangeredTradition),
    isSampleData: false,
  });
}

export async function adminCreateSource(input: {
  title: string;
  authorOrOrigin: string;
  publicationOrArchive: string;
  year?: number;
  url?: string;
  epistemicCategory: string;
  excerpt: string;
  reliabilityNote?: string;
}, adminId: string) {
  return Source.create({
    ...input,
    verifiedBy: new Types.ObjectId(adminId),
    verificationStatus: 'approved',
    isSampleData: false,
  });
}

export async function adminCreateOrReviewFoodStory(
  adminId: string,
  payload: {
    storyId?: string;
    verificationStatus?: 'approved' | 'needs_revision' | 'rejected';
    reviewNotes?: string;
    title?: string;
    subtitle?: string;
    storyType?: string;
    epistemicClassification?: string;
    body?: string;
    dishId?: string;
    stateId?: string;
    cityId?: string;
    heroImage?: string;
    sourceIds?: string[];
  }
) {
  if (payload.storyId) {
    const story = await FoodStory.findByIdAndUpdate(
      payload.storyId,
      {
        $set: {
          verificationStatus: payload.verificationStatus || 'approved',
          reviewNotes: payload.reviewNotes,
          reviewedBy: new Types.ObjectId(adminId),
          reviewedAt: new Date(),
        },
      },
      { new: true }
    );
    if (!story) throw new AppError('Story not found', 404, 'NOT_FOUND');
    return story;
  }

  return FoodStory.create({
    title: payload.title,
    slug: slugify(payload.title || `story-${Date.now()}`),
    subtitle: payload.subtitle,
    storyType: payload.storyType || 'dish_origin',
    epistemicClassification: payload.epistemicClassification || 'documented_historical_fact',
    body: payload.body,
    dish: payload.dishId ? new Types.ObjectId(payload.dishId) : undefined,
    state: payload.stateId ? new Types.ObjectId(payload.stateId) : undefined,
    city: payload.cityId ? new Types.ObjectId(payload.cityId) : undefined,
    sources: (payload.sourceIds || []).map((id) => new Types.ObjectId(id)),
    heroImage: payload.heroImage || 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=1200&q=80',
    verificationStatus: 'approved',
    reviewedBy: new Types.ObjectId(adminId),
    reviewedAt: new Date(),
    isSampleData: false,
  });
}

export async function adminVerifyRestaurant(
  restaurantId: string,
  status: 'verified' | 'rejected' | 'sample_curated',
  isFeatured?: boolean
) {
  const updates: Record<string, unknown> = { verificationStatus: status };
  if (typeof isFeatured === 'boolean') updates.isFeatured = isFeatured;
  const restaurant = await Restaurant.findByIdAndUpdate(restaurantId, { $set: updates }, { new: true });
  if (!restaurant) throw new AppError('Restaurant not found', 404, 'NOT_FOUND');
  return restaurant;
}

export async function adminModerateCommunityPost(postId: string, moderationStatus: 'approved' | 'flagged' | 'removed') {
  const post = await CommunityPost.findByIdAndUpdate(postId, { $set: { moderationStatus } }, { new: true });
  if (!post) throw new AppError('Post not found', 404, 'NOT_FOUND');
  return post;
}

export async function adminModerateReview(reviewId: string, moderationStatus: 'approved' | 'flagged' | 'removed') {
  const review = await Review.findByIdAndUpdate(reviewId, { $set: { moderationStatus } }, { new: true });
  if (!review) throw new AppError('Review not found', 404, 'NOT_FOUND');
  return review;
}

export async function adminVerifyContributor(contributorId: string, verified: boolean, adminId: string) {
  const contrib = await Contributor.findByIdAndUpdate(
    contributorId,
    { $set: { verified, verifiedAt: verified ? new Date() : undefined, verifiedBy: new Types.ObjectId(adminId) } },
    { new: true }
  );
  if (!contrib) throw new AppError('Contributor not found', 404, 'NOT_FOUND');
  return contrib;
}

export async function adminGetModerationQueues() {
  const [restaurants, stories, posts, reviews, orders, sources, contributors] = await Promise.all([
    Restaurant.find().sort({ createdAt: -1 }).limit(50).lean(),
    FoodStory.find().populate('sources', 'title epistemicCategory').sort({ createdAt: -1 }).limit(40).lean(),
    CommunityPost.find().populate('author', 'name username').sort({ createdAt: -1 }).limit(40).lean(),
    Review.find().populate('user', 'name username').sort({ createdAt: -1 }).limit(40).lean(),
    Order.find().populate('user', 'name email').sort({ createdAt: -1 }).limit(40).lean(),
    Source.find().sort({ createdAt: -1 }).limit(40).lean(),
    Contributor.find().populate('user', 'name username email').sort({ createdAt: -1 }).limit(30).lean(),
  ]);
  return { restaurants, stories, posts, reviews, orders, sources, contributors };
}

export async function adminToggleMenuModeration(menuItemId: string, moderationStatus: 'approved' | 'pending' | 'flagged') {
  const item = await MenuItem.findByIdAndUpdate(menuItemId, { $set: { moderationStatus } }, { new: true });
  if (!item) throw new AppError('Menu item not found', 404, 'NOT_FOUND');
  return item;
}
