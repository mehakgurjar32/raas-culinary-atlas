import mongoose, { Document, Schema } from 'mongoose';

export interface IState extends Document {
  name: string;
  nativeName?: string;
  nativeScriptLanguage?: string;
  slug: string;
  type: 'state' | 'union_territory';
  region: 'North' | 'South' | 'East' | 'West' | 'Central' | 'Northeast' | 'Islands';
  capital: string;
  coordinates: [number, number]; // [lng, lat]
  tagline: string;
  introduction: string;
  culinaryIdentity: string;
  culturalHistory: string;
  popularCategories: string[];
  localIngredients: string[];
  traditionalRecipesSummary: string[];
  seasonalFoods: { season: string; highlights: string[] }[];
  culturalFestivals: { name: string; foodTradition: string; month: string }[];
  lesserKnownSpecialities: string[];
  heroImage: string;
  accentColor: string;
  contentMaturity: 'curated' | 'developing';
  isFeatured: boolean;
  isSampleData: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const stateSchema = new Schema<IState>(
  {
    name: { type: String, required: true, unique: true, trim: true },
    nativeName: { type: String, trim: true },
    nativeScriptLanguage: { type: String, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    type: { type: String, enum: ['state', 'union_territory'], required: true },
    region: {
      type: String,
      enum: ['North', 'South', 'East', 'West', 'Central', 'Northeast', 'Islands'],
      required: true,
    },
    capital: { type: String, required: true, trim: true },
    coordinates: { type: [Number], required: true },
    tagline: { type: String, required: true },
    introduction: { type: String, required: true },
    culinaryIdentity: { type: String, required: true },
    culturalHistory: { type: String, required: true },
    popularCategories: [{ type: String }],
    localIngredients: [{ type: String }],
    traditionalRecipesSummary: [{ type: String }],
    seasonalFoods: [
      {
        season: { type: String, required: true },
        highlights: [{ type: String }],
      },
    ],
    culturalFestivals: [
      {
        name: { type: String, required: true },
        foodTradition: { type: String, required: true },
        month: { type: String, required: true },
      },
    ],
    lesserKnownSpecialities: [{ type: String }],
    heroImage: { type: String, required: true },
    accentColor: { type: String, default: '#702D35' },
    contentMaturity: { type: String, enum: ['curated', 'developing'], default: 'curated' },
    isFeatured: { type: Boolean, default: false },
    isSampleData: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'states' }
);

stateSchema.index({ region: 1, type: 1 });
stateSchema.index({ name: 'text', tagline: 'text', culinaryIdentity: 'text', localIngredients: 'text' });

export const State = mongoose.model<IState>('State', stateSchema);
