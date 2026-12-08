import mongoose, { Document, Schema, Types } from 'mongoose';

export type EpistemicCategory =
  | 'documented_historical_fact'
  | 'academic_research'
  | 'oral_tradition'
  | 'popular_legend'
  | 'community_contributed';

export interface ISource extends Document {
  title: string;
  authorOrOrigin: string;
  publicationOrArchive: string;
  year?: number;
  url?: string;
  epistemicCategory: EpistemicCategory;
  excerpt: string;
  reliabilityNote: string;
  verifiedBy?: Types.ObjectId;
  verificationStatus: 'pending' | 'approved' | 'disputed' | 'rejected';
  isSampleData: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const sourceSchema = new Schema<ISource>(
  {
    title: { type: String, required: true, trim: true },
    authorOrOrigin: { type: String, required: true, trim: true },
    publicationOrArchive: { type: String, required: true, trim: true },
    year: { type: Number },
    url: { type: String, trim: true },
    epistemicCategory: {
      type: String,
      enum: [
        'documented_historical_fact',
        'academic_research',
        'oral_tradition',
        'popular_legend',
        'community_contributed',
      ],
      required: true,
    },
    excerpt: { type: String, required: true },
    reliabilityNote: { type: String, default: '' },
    verifiedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    verificationStatus: {
      type: String,
      enum: ['pending', 'approved', 'disputed', 'rejected'],
      default: 'approved',
    },
    isSampleData: { type: Boolean, default: false },
  },
  { timestamps: true, collection: 'sources' }
);

sourceSchema.index({ epistemicCategory: 1, verificationStatus: 1 });
sourceSchema.index({ title: 'text', authorOrOrigin: 'text', excerpt: 'text' });

export const Source = mongoose.model<ISource>('Source', sourceSchema);
