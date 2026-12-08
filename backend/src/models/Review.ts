import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IReview extends Document {
  user: Types.ObjectId;
  targetType: 'restaurant' | 'dish';
  targetId: Types.ObjectId;
  order?: Types.ObjectId;
  rating: number;
  title: string;
  comment: string;
  photos: string[];
  verifiedPurchase: boolean;
  moderationStatus: 'approved' | 'pending' | 'flagged' | 'removed';
  createdAt: Date;
  updatedAt: Date;
}

const reviewSchema = new Schema<IReview>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    targetType: { type: String, enum: ['restaurant', 'dish'], required: true },
    targetId: { type: Schema.Types.ObjectId, required: true },
    order: { type: Schema.Types.ObjectId, ref: 'Order' },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, required: true, trim: true, maxlength: 140 },
    comment: { type: String, required: true, maxlength: 1500 },
    photos: [{ type: String }],
    verifiedPurchase: { type: Boolean, default: false },
    moderationStatus: {
      type: String,
      enum: ['approved', 'pending', 'flagged', 'removed'],
      default: 'approved',
    },
  },
  { timestamps: true, collection: 'reviews' }
);

reviewSchema.index({ targetType: 1, targetId: 1, moderationStatus: 1, createdAt: -1 });
reviewSchema.index({ user: 1, targetType: 1, targetId: 1 });

export const Review = mongoose.model<IReview>('Review', reviewSchema);
