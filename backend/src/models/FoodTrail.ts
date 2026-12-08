import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IFoodTrail extends Document {
  title: string;
  slug: string;
  subtitle: string;
  description: string;
  city: Types.ObjectId;
  cityName: string;
  stateName: string;
  travelMode: 'walking' | 'driving' | 'mixed';
  durationHours: number;
  distanceKm: number;
  estimatedBudgetInr: number;
  bestTimeOfDay: 'Morning' | 'Afternoon' | 'Evening' | 'Full Day';
  stops: {
    orderIndex: number;
    title: string;
    stopType: 'restaurant' | 'landmark' | 'market';
    restaurant?: Types.ObjectId;
    recommendedDish?: Types.ObjectId;
    recommendedDishName: string;
    notes: string;
    durationMinutes: number;
    location: {
      type: 'Point';
      coordinates: [number, number];
    };
  }[];
  heroImage: string;
  createdBy?: Types.ObjectId;
  isCurated: boolean;
  isPublic: boolean;
  savedCount: number;
  isSampleData: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const foodTrailSchema = new Schema<IFoodTrail>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    subtitle: { type: String, required: true },
    description: { type: String, required: true },
    city: { type: Schema.Types.ObjectId, ref: 'City', required: true },
    cityName: { type: String, required: true },
    stateName: { type: String, required: true },
    travelMode: { type: String, enum: ['walking', 'driving', 'mixed'], default: 'walking' },
    durationHours: { type: Number, required: true, default: 3 },
    distanceKm: { type: Number, required: true, default: 3.5 },
    estimatedBudgetInr: { type: Number, required: true, default: 650 },
    bestTimeOfDay: {
      type: String,
      enum: ['Morning', 'Afternoon', 'Evening', 'Full Day'],
      default: 'Evening',
    },
    stops: [
      {
        orderIndex: { type: Number, required: true },
        title: { type: String, required: true },
        stopType: { type: String, enum: ['restaurant', 'landmark', 'market'], default: 'restaurant' },
        restaurant: { type: Schema.Types.ObjectId, ref: 'Restaurant' },
        recommendedDish: { type: Schema.Types.ObjectId, ref: 'Dish' },
        recommendedDishName: { type: String, required: true },
        notes: { type: String, required: true },
        durationMinutes: { type: Number, default: 35 },
        location: {
          type: { type: String, enum: ['Point'], default: 'Point' },
          coordinates: { type: [Number], required: true },
        },
      },
    ],
    heroImage: { type: String, required: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    isCurated: { type: Boolean, default: true },
    isPublic: { type: Boolean, default: true },
    savedCount: { type: Number, default: 0 },
    isSampleData: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'foodTrails' }
);

foodTrailSchema.index({ city: 1, travelMode: 1, isPublic: 1 });
foodTrailSchema.index({ title: 'text', description: 'text', cityName: 'text' });

export const FoodTrail = mongoose.model<IFoodTrail>('FoodTrail', foodTrailSchema);
