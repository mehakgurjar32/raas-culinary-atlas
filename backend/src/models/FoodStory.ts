import mongoose, { Document, Schema, Types } from 'mongoose';
import { EpistemicCategory } from './Source';

export interface IFoodStory extends Document {
  title: string;
  slug: string;
  subtitle: string;
  storyType: 'dish_origin' | 'city_chronicle' | 'forgotten_flavour' | 'royal_kitchen' | 'community_heirloom';
  epistemicClassification: EpistemicCategory;
  dish?: Types.ObjectId;
  state?: Types.ObjectId;
  city?: Types.ObjectId;
  eraOrCentury?: string;
  body: string;
  keyTakeaways: string[];
  sources: Types.ObjectId[];
  verificationStatus: 'pending' | 'approved' | 'needs_revision' | 'rejected';
  reviewedBy?: Types.ObjectId;
  reviewedAt?: Date;
  reviewNotes?: string;
  author?: Types.ObjectId;
  heroImage: string;
  readTimeMinutes: number;
  isFeatured: boolean;
  isSampleData: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const foodStorySchema = new Schema<IFoodStory>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    subtitle: { type: String, required: true },
    storyType: {
      type: String,
      enum: ['dish_origin', 'city_chronicle', 'forgotten_flavour', 'royal_kitchen', 'community_heirloom'],
      required: true,
    },
    epistemicClassification: {
      type: String,
      enum: [
        'documented_historical_fact',
        'academic_research',
        'oral_tradition',
        'popular_legend',
        'community_contributed',
      ],
      required: true,
    },
    dish: { type: Schema.Types.ObjectId, ref: 'Dish' },
    state: { type: Schema.Types.ObjectId, ref: 'State' },
    city: { type: Schema.Types.ObjectId, ref: 'City' },
    eraOrCentury: { type: String },
    body: { type: String, required: true },
    keyTakeaways: [{ type: String }],
    sources: [{ type: Schema.Types.ObjectId, ref: 'Source' }],
    verificationStatus: {
      type: String,
      enum: ['pending', 'approved', 'needs_revision', 'rejected'],
      default: 'approved',
    },
    reviewedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    reviewedAt: { type: Date },
    reviewNotes: { type: String },
    author: { type: Schema.Types.ObjectId, ref: 'User' },
    heroImage: { type: String, required: true },
    readTimeMinutes: { type: Number, default: 4 },
    isFeatured: { type: Boolean, default: false },
    isSampleData: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'foodStories' }
);

foodStorySchema.index({ verificationStatus: 1, epistemicClassification: 1, storyType: 1 });
foodStorySchema.index({ dish: 1, state: 1, city: 1 });
foodStorySchema.index({ title: 'text', subtitle: 'text', body: 'text', keyTakeaways: 'text' });

export const FoodStory = mongoose.model<IFoodStory>('FoodStory', foodStorySchema);
