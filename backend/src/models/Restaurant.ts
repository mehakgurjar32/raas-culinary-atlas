import mongoose, { Document, Schema, Types } from 'mongoose';

export type RestaurantCategory =
  | 'Heritage Eateries'
  | 'Street Food'
  | 'Traditional Sweet Shops'
  | 'Family-Owned Kitchens'
  | 'Regional Thali Houses'
  | 'Village-Style Food'
  | 'Royal Cuisine'
  | 'Local Hidden Gems'
  | 'Traditional Recipe Specialists';

export interface IRestaurant extends Document {
  name: string;
  slug: string;
  owner?: Types.ObjectId;
  description: string;
  heritageStory?: string;
  establishedYear?: number;
  categories: RestaurantCategory[];
  cuisines: string[];
  photos: string[];
  address: string;
  landmark?: string;
  city: Types.ObjectId;
  cityName: string;
  state?: Types.ObjectId;
  stateName: string;
  country: string;
  isInternational: boolean;
  location: {
    type: 'Point';
    coordinates: [number, number]; // [lng, lat]
  };
  specialityDishes: Types.ObjectId[];
  specialityDishNames: string[];
  priceTier: '₹' | '₹₹' | '₹₹₹' | '₹₹₹₹';
  averageCostForTwo: number;
  openingHours: {
    monday: string;
    tuesday: string;
    wednesday: string;
    thursday: string;
    friday: string;
    saturday: string;
    sunday: string;
  };
  averageRating: number;
  reviewCount: number;
  deliveryAvailable: boolean;
  deliveryRadiusKm: number;
  deliveryFeeInr: number;
  pickupAvailable: boolean;
  estimatedPrepMinutes: number;
  websiteUrl?: string;
  verificationStatus: 'pending' | 'verified' | 'sample_curated' | 'rejected';
  isSampleData: boolean;
  isActive: boolean;
  isFeatured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const restaurantSchema = new Schema<IRestaurant>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    owner: { type: Schema.Types.ObjectId, ref: 'User' },
    description: { type: String, required: true },
    heritageStory: { type: String, default: '' },
    establishedYear: { type: Number },
    categories: [
      {
        type: String,
        enum: [
          'Heritage Eateries',
          'Street Food',
          'Traditional Sweet Shops',
          'Family-Owned Kitchens',
          'Regional Thali Houses',
          'Village-Style Food',
          'Royal Cuisine',
          'Local Hidden Gems',
          'Traditional Recipe Specialists',
        ],
        required: true,
      },
    ],
    cuisines: [{ type: String, required: true }],
    photos: [{ type: String, required: true }],
    address: { type: String, required: true },
    landmark: { type: String },
    city: { type: Schema.Types.ObjectId, ref: 'City', required: true },
    cityName: { type: String, required: true },
    state: { type: Schema.Types.ObjectId, ref: 'State' },
    stateName: { type: String, required: true },
    country: { type: String, default: 'India' },
    isInternational: { type: Boolean, default: false },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true },
    },
    specialityDishes: [{ type: Schema.Types.ObjectId, ref: 'Dish' }],
    specialityDishNames: [{ type: String }],
    priceTier: { type: String, enum: ['₹', '₹₹', '₹₹₹', '₹₹₹₹'], default: '₹₹' },
    averageCostForTwo: { type: Number, default: 500 },
    openingHours: {
      monday: { type: String, default: '09:00 AM - 10:30 PM' },
      tuesday: { type: String, default: '09:00 AM - 10:30 PM' },
      wednesday: { type: String, default: '09:00 AM - 10:30 PM' },
      thursday: { type: String, default: '09:00 AM - 10:30 PM' },
      friday: { type: String, default: '09:00 AM - 11:00 PM' },
      saturday: { type: String, default: '09:00 AM - 11:00 PM' },
      sunday: { type: String, default: '09:00 AM - 10:30 PM' },
    },
    averageRating: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },
    deliveryAvailable: { type: Boolean, default: false },
    deliveryRadiusKm: { type: Number, default: 5 },
    deliveryFeeInr: { type: Number, default: 40 },
    pickupAvailable: { type: Boolean, default: true },
    estimatedPrepMinutes: { type: Number, default: 25 },
    websiteUrl: { type: String, trim: true },
    verificationStatus: {
      type: String,
      enum: ['pending', 'verified', 'sample_curated', 'rejected'],
      default: 'pending',
    },
    isSampleData: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
  },
  { timestamps: true, collection: 'restaurants' }
);

restaurantSchema.index({ location: '2dsphere' });
restaurantSchema.index({ city: 1, isActive: 1, verificationStatus: 1 });
restaurantSchema.index({ categories: 1, priceTier: 1, averageRating: -1 });
restaurantSchema.index({ owner: 1 });
restaurantSchema.index({ name: 'text', description: 'text', cuisines: 'text', specialityDishNames: 'text', cityName: 'text' });

export const Restaurant = mongoose.model<IRestaurant>('Restaurant', restaurantSchema);
