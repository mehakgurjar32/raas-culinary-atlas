import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IContributor extends Document {
  user: Types.ObjectId;
  displayName: string;
  region: string;
  specialty: string;
  credentials: string;
  verified: boolean;
  verifiedAt?: Date;
  verifiedBy?: Types.ObjectId;
  contributionsCount: number;
  bio: string;
  createdAt: Date;
  updatedAt: Date;
}

const contributorSchema = new Schema<IContributor>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    displayName: { type: String, required: true, trim: true },
    region: { type: String, required: true, trim: true },
    specialty: { type: String, required: true, trim: true },
    credentials: { type: String, default: 'Regional Culinary Chronicler' },
    verified: { type: Boolean, default: false },
    verifiedAt: { type: Date },
    verifiedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    contributionsCount: { type: Number, default: 0 },
    bio: { type: String, maxlength: 600, default: '' },
  },
  { timestamps: true, collection: 'contributors' }
);

contributorSchema.index({ verified: 1, region: 1 });

export const Contributor = mongoose.model<IContributor>('Contributor', contributorSchema);
