import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IMenuItem extends Document {
  restaurant: Types.ObjectId;
  dish?: Types.ObjectId;
  name: string;
  regionalName?: string;
  description: string;
  category: string;
  priceInr: number;
  imageUrl?: string;
  dietaryType: 'Vegetarian' | 'Vegan' | 'Non-Vegetarian' | 'Eggetarian' | 'Jain-Friendly';
  spiceLevel: 'Mild' | 'Medium' | 'Spiced' | 'Fiery';
  variations: {
    name: string;
    priceDeltaInr: number;
  }[];
  addOns: {
    name: string;
    priceInr: number;
  }[];
  isSignature: boolean;
  isAvailable: boolean;
  preparationMinutes: number;
  moderationStatus: 'approved' | 'pending' | 'flagged';
  isSampleData: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const menuItemSchema = new Schema<IMenuItem>(
  {
    restaurant: { type: Schema.Types.ObjectId, ref: 'Restaurant', required: true },
    dish: { type: Schema.Types.ObjectId, ref: 'Dish' },
    name: { type: String, required: true, trim: true },
    regionalName: { type: String, trim: true },
    description: { type: String, required: true },
    category: { type: String, required: true, default: 'Specialities' },
    priceInr: { type: Number, required: true, min: 1 },
    imageUrl: { type: String },
    dietaryType: {
      type: String,
      enum: ['Vegetarian', 'Vegan', 'Non-Vegetarian', 'Eggetarian', 'Jain-Friendly'],
      default: 'Vegetarian',
    },
    spiceLevel: { type: String, enum: ['Mild', 'Medium', 'Spiced', 'Fiery'], default: 'Medium' },
    variations: [
      {
        name: { type: String, required: true },
        priceDeltaInr: { type: Number, required: true, default: 0 },
      },
    ],
    addOns: [
      {
        name: { type: String, required: true },
        priceInr: { type: Number, required: true, min: 0 },
      },
    ],
    isSignature: { type: Boolean, default: false },
    isAvailable: { type: Boolean, default: true },
    preparationMinutes: { type: Number, default: 20 },
    moderationStatus: { type: String, enum: ['approved', 'pending', 'flagged'], default: 'approved' },
    isSampleData: { type: Boolean, default: false },
  },
  { timestamps: true, collection: 'menuItems' }
);

menuItemSchema.index({ restaurant: 1, isAvailable: 1, category: 1 });
menuItemSchema.index({ dish: 1 });
menuItemSchema.index({ name: 'text', description: 'text' });

export const MenuItem = mongoose.model<IMenuItem>('MenuItem', menuItemSchema);
