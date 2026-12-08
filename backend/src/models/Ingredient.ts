import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IIngredient extends Document {
  name: string;
  regionalNames: { language: string; name: string }[];
  slug: string;
  category: 'Spice' | 'Grain' | 'Lentil' | 'Herb' | 'Dairy' | 'Fruit & Vegetable' | 'Ferment' | 'Sweetener' | 'Fat & Oil';
  originRegion: string;
  states: Types.ObjectId[];
  description: string;
  botanicalName?: string;
  seasonality: string[];
  regionalUses: { region: string; usage: string }[];
  culinaryRole: string;
  imageUrl: string;
  isSampleData: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ingredientSchema = new Schema<IIngredient>(
  {
    name: { type: String, required: true, unique: true, trim: true },
    regionalNames: [{ language: String, name: String }],
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    category: {
      type: String,
      enum: ['Spice', 'Grain', 'Lentil', 'Herb', 'Dairy', 'Fruit & Vegetable', 'Ferment', 'Sweetener', 'Fat & Oil'],
      required: true,
    },
    originRegion: { type: String, required: true },
    states: [{ type: Schema.Types.ObjectId, ref: 'State' }],
    description: { type: String, required: true },
    botanicalName: { type: String },
    seasonality: [{ type: String }],
    regionalUses: [{ region: String, usage: String }],
    culinaryRole: { type: String, required: true },
    imageUrl: { type: String, required: true },
    isSampleData: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'ingredients' }
);

ingredientSchema.index({ category: 1 });
ingredientSchema.index({ name: 'text', description: 'text', originRegion: 'text' });

export const Ingredient = mongoose.model<IIngredient>('Ingredient', ingredientSchema);
