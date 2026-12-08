import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IDistrict extends Document {
  name: string;
  slug: string;
  state: Types.ObjectId;
  city?: Types.ObjectId;
  description: string;
  localProduce: string[];
  specialityDishes: string[];
  coordinates: [number, number];
  isSampleData: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const districtSchema = new Schema<IDistrict>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    state: { type: Schema.Types.ObjectId, ref: 'State', required: true },
    city: { type: Schema.Types.ObjectId, ref: 'City' },
    description: { type: String, required: true },
    localProduce: [{ type: String }],
    specialityDishes: [{ type: String }],
    coordinates: { type: [Number], required: true },
    isSampleData: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'districts' }
);

districtSchema.index({ state: 1, city: 1 });
districtSchema.index({ name: 'text', localProduce: 'text', specialityDishes: 'text' });

export const District = mongoose.model<IDistrict>('District', districtSchema);
