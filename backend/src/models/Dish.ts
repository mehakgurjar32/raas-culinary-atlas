import mongoose, { Document, Schema, Types } from 'mongoose';

export type DishCategory =
  | 'Famous Indian Dishes'
  | 'Hidden Regional Gems'
  | 'Forgotten Flavours'
  | 'Traditional Sweets'
  | 'Street Food'
  | 'Royal Cuisine'
  | 'Village Cuisine'
  | 'Festival Specialities'
  | 'Seasonal Foods'
  | 'Traditional Breakfast'
  | 'Heritage Recipes';

export interface IDish extends Document {
  name: string;
  regionalName?: string;
  alternateSpellings: string[];
  slug: string;
  state: Types.ObjectId;
  stateName: string;
  city?: Types.ObjectId;
  cityName?: string;
  district?: Types.ObjectId;
  categories: DishCategory[];
  description: string;
  ingredients: string[];
  ingredientRefs: Types.ObjectId[];
  preparationMethod: string[];
  cookingTechniques: string[];
  culturalSignificance: string;
  historicalBackground: string;
  originAndTraditions: string;
  seasonalAvailability: string[];
  festivalAssociations: string[];
  dietaryClassification: 'Vegetarian' | 'Vegan' | 'Non-Vegetarian' | 'Eggetarian' | 'Jain-Friendly' | 'Pescatarian';
  allergens: string[];
  spiceLevel: 'Mild' | 'Medium' | 'Spiced' | 'Fiery';
  typicalPriceRangeInr: { min: number; max: number };
  images: string[];
  relatedDishes: Types.ObjectId[];
  sources: Types.ObjectId[];
  historicalVerificationStatus: 'verified' | 'pending_review' | 'oral_tradition_noted';
  isFeatured: boolean;
  isEndangeredTradition: boolean;
  isSampleData: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const dishSchema = new Schema<IDish>(
  {
    name: { type: String, required: true, trim: true },
    regionalName: { type: String, trim: true },
    alternateSpellings: [{ type: String, trim: true }],
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    state: { type: Schema.Types.ObjectId, ref: 'State', required: true },
    stateName: { type: String, required: true },
    city: { type: Schema.Types.ObjectId, ref: 'City' },
    cityName: { type: String },
    district: { type: Schema.Types.ObjectId, ref: 'District' },
    categories: [
      {
        type: String,
        enum: [
          'Famous Indian Dishes',
          'Hidden Regional Gems',
          'Forgotten Flavours',
          'Traditional Sweets',
          'Street Food',
          'Royal Cuisine',
          'Village Cuisine',
          'Festival Specialities',
          'Seasonal Foods',
          'Traditional Breakfast',
          'Heritage Recipes',
        ],
        required: true,
      },
    ],
    description: { type: String, required: true },
    ingredients: [{ type: String, required: true }],
    ingredientRefs: [{ type: Schema.Types.ObjectId, ref: 'Ingredient' }],
    preparationMethod: [{ type: String, required: true }],
    cookingTechniques: [{ type: String }],
    culturalSignificance: { type: String, required: true },
    historicalBackground: { type: String, required: true },
    originAndTraditions: { type: String, required: true },
    seasonalAvailability: [{ type: String }],
    festivalAssociations: [{ type: String }],
    dietaryClassification: {
      type: String,
      enum: ['Vegetarian', 'Vegan', 'Non-Vegetarian', 'Eggetarian', 'Jain-Friendly', 'Pescatarian'],
      required: true,
    },
    allergens: [{ type: String }],
    spiceLevel: { type: String, enum: ['Mild', 'Medium', 'Spiced', 'Fiery'], default: 'Medium' },
    typicalPriceRangeInr: {
      min: { type: Number, default: 60 },
      max: { type: Number, default: 350 },
    },
    images: [{ type: String, required: true }],
    relatedDishes: [{ type: Schema.Types.ObjectId, ref: 'Dish' }],
    sources: [{ type: Schema.Types.ObjectId, ref: 'Source' }],
    historicalVerificationStatus: {
      type: String,
      enum: ['verified', 'pending_review', 'oral_tradition_noted'],
      default: 'verified',
    },
    isFeatured: { type: Boolean, default: false },
    isEndangeredTradition: { type: Boolean, default: false },
    isSampleData: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'dishes' }
);

dishSchema.index({ state: 1, city: 1 });
dishSchema.index({ categories: 1, dietaryClassification: 1 });
dishSchema.index({ isFeatured: 1, isEndangeredTradition: 1 });
dishSchema.index({
  name: 'text',
  regionalName: 'text',
  alternateSpellings: 'text',
  description: 'text',
  ingredients: 'text',
  stateName: 'text',
  cityName: 'text',
});

export const Dish = mongoose.model<IDish>('Dish', dishSchema);
