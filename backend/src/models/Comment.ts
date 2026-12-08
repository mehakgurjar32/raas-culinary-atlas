import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IComment extends Document {
  post: Types.ObjectId;
  author: Types.ObjectId;
  body: string;
  parentComment?: Types.ObjectId;
  moderationStatus: 'approved' | 'flagged' | 'removed';
  createdAt: Date;
  updatedAt: Date;
}

const commentSchema = new Schema<IComment>(
  {
    post: { type: Schema.Types.ObjectId, ref: 'CommunityPost', required: true },
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    body: { type: String, required: true, trim: true, maxlength: 1000 },
    parentComment: { type: Schema.Types.ObjectId, ref: 'Comment' },
    moderationStatus: { type: String, enum: ['approved', 'flagged', 'removed'], default: 'approved' },
  },
  { timestamps: true, collection: 'comments' }
);

commentSchema.index({ post: 1, createdAt: 1 });

export const Comment = mongoose.model<IComment>('Comment', commentSchema);
