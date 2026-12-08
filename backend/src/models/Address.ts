import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IAddress extends Document {
  user: Types.ObjectId;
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
  location?: {
    type: 'Point';
    coordinates: [number, number]; // [lng, lat]
  };
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const addressSchema = new Schema<IAddress>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    label: { type: String, default: 'Home', trim: true },
    recipientName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    line1: { type: String, required: true, trim: true },
    line2: { type: String, trim: true },
    landmark: { type: String, trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    pincode: { type: String, required: true, trim: true },
    country: { type: String, default: 'India', trim: true },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], default: [77.209, 28.6139] },
    },
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true, collection: 'addresses' }
);

addressSchema.index({ user: 1, isDefault: -1 });
addressSchema.index({ location: '2dsphere' });

export const Address = mongoose.model<IAddress>('Address', addressSchema);
