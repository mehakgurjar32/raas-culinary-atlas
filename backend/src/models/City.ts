import mongoose, { Document, Schema, Types } from 'mongoose';

export interface ICity extends Document {
  name: string;
  nativeName?: string;
  slug: string;
  state?: Types.ObjectId;
  stateSlug?: string;
  stateName: string;
  country: string;
  isInternational: boolean;
  location: {
    type: 'Point';
    coordinates: [number, number]; // [lng, lat]
  };
  tagline: string;
  introduction: string;
  culinaryHeritage: string;
  signatureFlavours: string[];
  streetFoodHubs: string[];
  morningRituals: string;
  festivals: string[];
  bestTimeToVisit: string;
  heroImage: string;
  galleryImages: string[];
  contentMaturity: 'curated' | 'developing';
  isFeatured: boolean;
  isSampleData: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const citySchema = new Schema<ICity>(
  {
    name: { type: String, required: true, trim: true },
    nativeName: { type: String, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    state: { type: Schema.Types.ObjectId, ref: 'State' },
    stateSlug: { type: String, lowercase: true, trim: true },
    stateName: { type: String, required: true, trim: true },
    country: { type: String, default: 'India', trim: true },
    isInternational: { type: Boolean, default: false },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true },
    },
    tagline: { type: String, required: true },
    introduction: { type: String, required: true },
    culinaryHeritage: { type: String, required: true },
    signatureFlavours: [{ type: String }],
    streetFoodHubs: [{ type: String }],
    morningRituals: { type: String, default: '' },
    festivals: [{ type: String }],
    bestTimeToVisit: { type: String, default: 'October to March' },
    heroImage: { type: String, required: true },
    galleryImages: [{ type: String }],
    contentMaturity: { type: String, enum: ['curated', 'developing'], default: 'curated' },
    isFeatured: { type: Boolean, default: false },
    isSampleData: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'cities' }
);

citySchema.index({ state: 1, name: 1 });
citySchema.index({ isInternational: 1, isFeatured: 1 });
citySchema.index({ location: '2dsphere' });
citySchema.index({ name: 'text', stateName: 'text', tagline: 'text', signatureFlavours: 'text' });

export const City = mongoose.model<ICity>('City', citySchema);
