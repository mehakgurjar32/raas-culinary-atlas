import mongoose, { Document, Schema, Types } from 'mongoose';

export type CommunityPostType = 'food_diary' | 'dadi_nani_kitchen' | 'forgotten_flavour' | 'travel_note';

export interface ICommunityPost extends Document {
  author: Types.ObjectId;
  postType: CommunityPostType;
  title: string;
  body: string;
  familyAttribution?: string;
  regionName?: string;
  city?: Types.ObjectId;
  state?: Types.ObjectId;
  dish?: Types.ObjectId;
  ingredientsList: string[];
  cookingSteps: string[];
  photos: string[];
  videoUrl?: string;
  likes: Types.ObjectId[];
  savesCount: number;
  commentsCount: number;
  reports: {
    user: Types.ObjectId;
    reason: string;
    reportedAt: Date;
  }[];
  moderationStatus: 'approved' | 'pending' | 'flagged' | 'removed';
  isSampleData: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const communityPostSchema = new Schema<ICommunityPost>(
  {
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    postType: {
      type: String,
      enum: ['food_diary', 'dadi_nani_kitchen', 'forgotten_flavour', 'travel_note'],
      default: 'food_diary',
    },
    title: { type: String, required: true, trim: true, maxlength: 180 },
    body: { type: String, required: true, maxlength: 5000 },
    familyAttribution: { type: String, trim: true },
    regionName: { type: String, trim: true },
    city: { type: Schema.Types.ObjectId, ref: 'City' },
    state: { type: Schema.Types.ObjectId, ref: 'State' },
    dish: { type: Schema.Types.ObjectId, ref: 'Dish' },
    ingredientsList: [{ type: String }],
    cookingSteps: [{ type: String }],
    photos: [{ type: String }],
    videoUrl: { type: String },
    likes: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    savesCount: { type: Number, default: 0 },
    commentsCount: { type: Number, default: 0 },
    reports: [
      {
        user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        reason: { type: String, required: true },
        reportedAt: { type: Date, default: Date.now },
      },
    ],
    moderationStatus: {
      type: String,
      enum: ['approved', 'pending', 'flagged', 'removed'],
      default: 'approved',
    },
    isSampleData: { type: Boolean, default: false },
  },
  { timestamps: true, collection: 'communityPosts' }
);

communityPostSchema.index({ postType: 1, moderationStatus: 1, createdAt: -1 });
communityPostSchema.index({ author: 1, createdAt: -1 });
communityPostSchema.index({ title: 'text', body: 'text', regionName: 'text' });

export const CommunityPost = mongoose.model<ICommunityPost>('CommunityPost', communityPostSchema);
