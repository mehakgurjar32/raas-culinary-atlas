import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9_.-]{3,32}$/, 'Username must be 3-32 lowercase letters, numbers, _, ., or -'),
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
  role: z.enum(['explorer', 'restaurant_owner', 'local_contributor']).optional().default('explorer'),
  preferredLanguage: z
    .enum(['en', 'hi', 'pa', 'bn', 'ta', 'te', 'gu', 'ml', 'mr', 'kn', 'as'])
    .optional()
    .default('en'),
});

export const loginSchema = z.object({
  emailOrUsername: z.string().trim().min(3),
  password: z.string().min(1),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(10),
  newPassword: z.string().min(8).max(128),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  bio: z.string().max(400).optional(),
  avatarUrl: z.string().optional(),
  preferredLanguage: z
    .enum(['en', 'hi', 'pa', 'bn', 'ta', 'te', 'gu', 'ml', 'mr', 'kn', 'as'])
    .optional(),
  favouriteCuisines: z.array(z.string().trim()).max(20).optional(),
  dietaryPreferences: z.array(z.string().trim()).max(15).optional(),
});

export const addressSchema = z.object({
  label: z.string().trim().min(1).max(40).default('Home'),
  recipientName: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(7).max(20),
  line1: z.string().trim().min(4).max(200),
  line2: z.string().trim().max(200).optional(),
  landmark: z.string().trim().max(120).optional(),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  pincode: z.string().trim().min(4).max(12),
  country: z.string().trim().default('India'),
  coordinates: z.tuple([z.number(), z.number()]).optional(),
  isDefault: z.boolean().optional().default(false),
});

export const savedItemToggleSchema = z.object({
  targetType: z.enum(['dish', 'city', 'restaurant', 'foodTrail', 'communityPost', 'ingredient']),
  targetId: z.string().min(12),
  note: z.string().max(240).optional(),
});

export const cartAddSchema = z.object({
  menuItemId: z.string().min(12),
  quantity: z.number().int().min(1).max(50).default(1),
  selectedVariationName: z.string().optional(),
  selectedAddOnNames: z.array(z.string()).optional().default([]),
  specialInstructions: z.string().max(240).optional(),
  replaceCartIfDifferentRestaurant: z.boolean().optional().default(false),
});

export const cartUpdateItemSchema = z.object({
  quantity: z.number().int().min(0).max(50),
});

export const checkoutPrepareSchema = z.object({
  fulfillmentType: z.enum(['delivery', 'pickup']),
  addressId: z.string().optional(),
  deliveryAddress: z
    .object({
      recipientName: z.string().min(2),
      phone: z.string().min(7),
      line1: z.string().min(4),
      line2: z.string().optional(),
      city: z.string().min(2),
      state: z.string().min(2),
      pincode: z.string().min(4),
    })
    .optional(),
  idempotencyKey: z.string().min(8).max(120),
});

export const checkoutConfirmSchema = z.object({
  gatewayOrderId: z.string().min(4),
  gatewayPaymentId: z.string().min(4),
  gatewaySignature: z.string().optional(),
  fulfillmentType: z.enum(['delivery', 'pickup']),
  deliveryAddress: z
    .object({
      recipientName: z.string().min(2),
      phone: z.string().min(7),
      line1: z.string().min(4),
      line2: z.string().optional(),
      city: z.string().min(2),
      state: z.string().min(2),
      pincode: z.string().min(4),
    })
    .optional(),
  idempotencyKey: z.string().min(8).max(120),
});

export const reviewCreateSchema = z.object({
  targetType: z.enum(['restaurant', 'dish']),
  targetId: z.string().min(12),
  orderId: z.string().optional(),
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().min(3).max(140),
  comment: z.string().trim().min(5).max(1500),
  photos: z.array(z.string()).optional().default([]),
});

export const swaadChatSchema = z.object({
  message: z.string().trim().min(1).max(2000),
  conversationId: z.string().optional(),
  sessionKey: z.string().optional(),
  userLocation: z
    .object({
      lat: z.number(),
      lng: z.number(),
      cityName: z.string().optional(),
    })
    .optional(),
  rememberPreferencesConsent: z.boolean().optional(),
});

export const communityPostSchema = z.object({
  postType: z.enum(['food_diary', 'dadi_nani_kitchen', 'forgotten_flavour', 'travel_note']).default('food_diary'),
  title: z.string().trim().min(4).max(180),
  body: z.string().trim().min(15).max(5000),
  familyAttribution: z.string().trim().max(180).optional(),
  regionName: z.string().trim().max(120).optional(),
  cityId: z.string().optional(),
  stateId: z.string().optional(),
  dishId: z.string().optional(),
  ingredientsList: z.array(z.string()).optional().default([]),
  cookingSteps: z.array(z.string()).optional().default([]),
  photos: z.array(z.string()).optional().default([]),
  videoUrl: z.string().optional(),
});

export const restaurantCreateSchema = z.object({
  name: z.string().trim().min(2).max(150),
  description: z.string().trim().min(15).max(2000),
  heritageStory: z.string().max(3000).optional(),
  establishedYear: z.number().int().min(1600).max(2026).optional(),
  categories: z.array(z.string()).min(1),
  cuisines: z.array(z.string()).min(1),
  photos: z.array(z.string()).optional().default([]),
  address: z.string().trim().min(5),
  landmark: z.string().optional(),
  cityId: z.string().min(12),
  coordinates: z.tuple([z.number(), z.number()]).optional(),
  priceTier: z.enum(['₹', '₹₹', '₹₹₹', '₹₹₹₹']).default('₹₹'),
  averageCostForTwo: z.number().min(50).max(20000).default(500),
  deliveryAvailable: z.boolean().default(false),
  deliveryRadiusKm: z.number().min(0).max(50).default(0),
  deliveryFeeInr: z.number().min(0).max(500).default(0),
  pickupAvailable: z.boolean().default(true),
  estimatedPrepMinutes: z.number().min(5).max(180).default(25),
  websiteUrl: z.string().url().optional().or(z.literal('')),
});

export const menuItemCreateSchema = z.object({
  name: z.string().trim().min(2).max(140),
  regionalName: z.string().optional(),
  description: z.string().trim().min(5).max(800),
  category: z.string().default('Specialities'),
  priceInr: z.number().min(1).max(50000),
  dishId: z.string().optional(),
  imageUrl: z.string().optional(),
  dietaryType: z.enum(['Vegetarian', 'Vegan', 'Non-Vegetarian', 'Eggetarian', 'Jain-Friendly']).default('Vegetarian'),
  spiceLevel: z.enum(['Mild', 'Medium', 'Spiced', 'Fiery']).default('Medium'),
  variations: z
    .array(z.object({ name: z.string().min(1), priceDeltaInr: z.number() }))
    .optional()
    .default([]),
  addOns: z
    .array(z.object({ name: z.string().min(1), priceInr: z.number().min(0) }))
    .optional()
    .default([]),
  isSignature: z.boolean().optional().default(false),
  isAvailable: z.boolean().optional().default(true),
  preparationMinutes: z.number().min(5).max(180).optional().default(20),
});
