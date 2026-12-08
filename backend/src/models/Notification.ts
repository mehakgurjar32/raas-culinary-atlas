import mongoose, { Document, Schema, Types } from 'mongoose';

export interface INotification extends Document {
  user: Types.ObjectId;
  type: 'order_update' | 'passport_stamp' | 'community' | 'system' | 'admin_review';
  title: string;
  message: string;
  linkUrl?: string;
  read: boolean;
  metadata?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const notificationSchema = new Schema<INotification>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    type: {
      type: String,
      enum: ['order_update', 'passport_stamp', 'community', 'system', 'admin_review'],
      required: true,
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    linkUrl: { type: String },
    read: { type: Boolean, default: false },
    metadata: { type: Schema.Types.Mixed },
  },
  { timestamps: true, collection: 'notifications' }
);

notificationSchema.index({ user: 1, read: 1, createdAt: -1 });

export const Notification = mongoose.model<INotification>('Notification', notificationSchema);
