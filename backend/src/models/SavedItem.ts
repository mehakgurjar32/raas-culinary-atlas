import mongoose, { Document, Schema, Types } from 'mongoose';

export type SavedTargetType = 'dish' | 'city' | 'restaurant' | 'foodTrail' | 'communityPost' | 'ingredient';

export interface ISavedItem extends Document {
  user: Types.ObjectId;
  targetType: SavedTargetType;
  targetId: Types.ObjectId;
  note?: string;
  createdAt: Date;
  updatedAt: Date;
}

const savedItemSchema = new Schema<ISavedItem>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    targetType: {
      type: String,
      enum: ['dish', 'city', 'restaurant', 'foodTrail', 'communityPost', 'ingredient'],
      required: true,
    },
    targetId: { type: Schema.Types.ObjectId, required: true },
    note: { type: String, maxlength: 240 },
  },
  { timestamps: true, collection: 'savedItems' }
);

savedItemSchema.index({ user: 1, targetType: 1, targetId: 1 }, { unique: true });

export const SavedItem = mongoose.model<ISavedItem>('SavedItem', savedItemSchema);
