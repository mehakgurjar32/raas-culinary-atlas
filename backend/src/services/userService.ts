import { Types } from 'mongoose';
import {
  Address,
  AiConversation,
  City,
  CommunityPost,
  Dish,
  FoodPassport,
  FoodTrail,
  Ingredient,
  Notification,
  Order,
  Restaurant,
  Review,
  SavedItem,
  State,
  User,
} from '../models';
import { AppError } from '../utils/errors';

export async function getUserProfileBundle(userId: string) {
  const user = await User.findById(userId).lean();
  if (!user) throw new AppError('User not found', 404, 'NOT_FOUND');

  const [passport, addresses, savedItems, recentOrders, reviews, conversations, unreadNotifications] =
    await Promise.all([
      FoodPassport.findOne({ user: userId })
        .populate('visitedStates', 'name slug')
        .populate('visitedCities', 'name slug stateName')
        .populate('dishesTried', 'name slug stateName images')
        .lean(),
      Address.find({ user: userId }).sort({ isDefault: -1, createdAt: -1 }).lean(),
      SavedItem.find({ user: userId }).sort({ createdAt: -1 }).lean(),
      Order.find({ user: userId }).sort({ createdAt: -1 }).limit(15).lean(),
      Review.find({ user: userId }).sort({ createdAt: -1 }).limit(20).lean(),
      AiConversation.find({ user: userId })
        .select('title lastActivityAt messages')
        .sort({ lastActivityAt: -1 })
        .limit(10)
        .lean(),
      Notification.countDocuments({ user: userId, read: false }),
    ]);

  // Hydrate savedItems cleanly
  const dishIds = savedItems.filter((s) => s.targetType === 'dish').map((s) => s.targetId);
  const cityIds = savedItems.filter((s) => s.targetType === 'city').map((s) => s.targetId);
  const restIds = savedItems.filter((s) => s.targetType === 'restaurant').map((s) => s.targetId);
  const trailIds = savedItems.filter((s) => s.targetType === 'foodTrail').map((s) => s.targetId);
  const postIds = savedItems.filter((s) => s.targetType === 'communityPost').map((s) => s.targetId);
  const ingIds = savedItems.filter((s) => s.targetType === 'ingredient').map((s) => s.targetId);

  const [dishes, cities, restaurants, trails, posts, ingredients] = await Promise.all([
    dishIds.length ? Dish.find({ _id: { $in: dishIds } }).select('name slug stateName images categories').lean() : [],
    cityIds.length ? City.find({ _id: { $in: cityIds } }).select('name slug stateName heroImage').lean() : [],
    restIds.length ? Restaurant.find({ _id: { $in: restIds } }).select('name slug cityName photos averageRating').lean() : [],
    trailIds.length ? FoodTrail.find({ _id: { $in: trailIds } }).select('title slug cityName heroImage').lean() : [],
    postIds.length ? CommunityPost.find({ _id: { $in: postIds } }).select('title postType regionName photos').lean() : [],
    ingIds.length ? Ingredient.find({ _id: { $in: ingIds } }).select('name slug category imageUrl').lean() : [],
  ]);

  return {
    user,
    passport,
    addresses,
    saved: { dishes, cities, restaurants, trails, posts, ingredients },
    recentOrders,
    reviews,
    aiHistory: conversations.map((c) => ({
      id: c._id,
      title: c.title,
      lastActivityAt: c.lastActivityAt,
      messageCount: c.messages.length,
    })),
    unreadNotifications,
  };
}

export async function updateUserProfile(
  userId: string,
  updates: {
    name?: string;
    bio?: string;
    avatarUrl?: string;
    preferredLanguage?: string;
    favouriteCuisines?: string[];
    dietaryPreferences?: string[];
  }
) {
  const user = await User.findByIdAndUpdate(
    userId,
    { $set: updates },
    { new: true, runValidators: true }
  );
  if (!user) throw new AppError('User not found', 404, 'NOT_FOUND');
  return user;
}

export async function listUserAddresses(userId: string) {
  return Address.find({ user: userId }).sort({ isDefault: -1, createdAt: -1 }).lean();
}

export async function createUserAddress(
  userId: string,
  data: {
    label: string;
    recipientName: string;
    phone: string;
    line1: string;
    line2?: string;
    landmark?: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
    coordinates?: [number, number];
    isDefault?: boolean;
  }
) {
  if (data.isDefault) {
    await Address.updateMany({ user: userId }, { $set: { isDefault: false } });
  }
  const count = await Address.countDocuments({ user: userId });
  return Address.create({
    user: userId,
    label: data.label,
    recipientName: data.recipientName,
    phone: data.phone,
    line1: data.line1,
    line2: data.line2,
    landmark: data.landmark,
    city: data.city,
    state: data.state,
    pincode: data.pincode,
    country: data.country,
    location: { type: 'Point', coordinates: data.coordinates || [77.209, 28.6139] },
    isDefault: Boolean(data.isDefault || count === 0),
  });
}

export async function deleteUserAddress(userId: string, addressId: string) {
  const deleted = await Address.findOneAndDelete({ _id: addressId, user: userId });
  if (!deleted) throw new AppError('Address not found', 404, 'NOT_FOUND');
  return { deleted: true };
}

export async function toggleSavedItem(
  userId: string,
  targetType: 'dish' | 'city' | 'restaurant' | 'foodTrail' | 'communityPost' | 'ingredient',
  targetId: string,
  note?: string
) {
  const existing = await SavedItem.findOne({ user: userId, targetType, targetId });
  if (existing) {
    await existing.deleteOne();
    if (targetType === 'foodTrail') {
      await FoodTrail.findByIdAndUpdate(targetId, { $inc: { savedCount: -1 } });
    } else if (targetType === 'communityPost') {
      await CommunityPost.findByIdAndUpdate(targetId, { $inc: { savesCount: -1 } });
    }
    return { saved: false };
  }

  await SavedItem.create({
    user: userId,
    targetType,
    targetId: new Types.ObjectId(targetId),
    note,
  });
  if (targetType === 'foodTrail') {
    await FoodTrail.findByIdAndUpdate(targetId, { $inc: { savedCount: 1 } });
  } else if (targetType === 'communityPost') {
    await CommunityPost.findByIdAndUpdate(targetId, { $inc: { savesCount: 1 } });
  }
  return { saved: true };
}

export async function recordExplorationAndStamp(
  userId: string,
  payload: {
    targetType: 'state' | 'city' | 'dish' | 'restaurant';
    targetId: string;
    title: string;
    slug: string;
    regionName?: string;
  }
) {
  const oid = new Types.ObjectId(payload.targetId);
  await User.findByIdAndUpdate(userId, {
    $push: {
      explorationHistory: {
        $each: [{ ...payload, targetId: oid, visitedAt: new Date() }],
        $position: 0,
        $slice: 40,
      },
    },
  });

  let passport = await FoodPassport.findOne({ user: userId });
  if (!passport) {
    passport = await FoodPassport.create({
      user: userId,
      passportNumber: `RAAS-${userId.slice(-6).toUpperCase()}`,
      stamps: [],
    });
  }

  const stampCode = `${payload.targetType.toUpperCase()}-${payload.slug.toUpperCase()}`;
  const alreadyStamped = passport.stamps.some((s) => s.stampCode === stampCode);
  let newlyEarned = false;

  if (!alreadyStamped && (payload.targetType === 'city' || payload.targetType === 'state' || payload.targetType === 'dish')) {
    newlyEarned = true;
    passport.stamps.push({
      stampCode,
      title: payload.title,
      subtitle:
        payload.targetType === 'city'
          ? 'City Explored'
          : payload.targetType === 'state'
          ? 'State Heritage Unlocked'
          : 'Dish Chronicled',
      regionName: payload.regionName || 'India',
      stampType: payload.targetType,
      targetId: oid,
      motif: payload.targetType === 'state' ? 'palace' : payload.targetType === 'city' ? 'compass' : 'thali',
      earnedAt: new Date(),
    });
  }

  if (payload.targetType === 'state' && !passport.visitedStates.some((id) => String(id) === payload.targetId)) {
    passport.visitedStates.push(oid);
  } else if (payload.targetType === 'city' && !passport.visitedCities.some((id) => String(id) === payload.targetId)) {
    passport.visitedCities.push(oid);
  } else if (payload.targetType === 'dish' && !passport.dishesTried.some((id) => String(id) === payload.targetId)) {
    passport.dishesTried.push(oid);
  }

  const totalStamps = passport.stamps.length;
  if (totalStamps >= 12) passport.culinaryRank = 'Royal Rasoi Maharathi';
  else if (totalStamps >= 6) passport.culinaryRank = 'Heritage Chronicler';
  else if (totalStamps >= 3) passport.culinaryRank = 'Flavour Explorer';

  await passport.save();
  return { passport, newlyEarned };
}

export async function listNotifications(userId: string) {
  return Notification.find({ user: userId }).sort({ createdAt: -1 }).limit(30).lean();
}

export async function markNotificationsRead(userId: string, notificationId?: string) {
  if (notificationId) {
    await Notification.updateOne({ _id: notificationId, user: userId }, { $set: { read: true } });
  } else {
    await Notification.updateMany({ user: userId, read: false }, { $set: { read: true } });
  }
  return { updated: true };
}
