import mongoose, { Document, Schema, Types } from 'mongoose';

export type UserRole = 'explorer' | 'restaurant_owner' | 'local_contributor' | 'admin';

export interface IUser extends Document {
  name: string;
  username: string;
  email: string;
  passwordHash?: string;
  googleId?: string;
  avatarUrl?: string;
  role: UserRole;
  isEmailVerified: boolean;
  emailVerificationToken?: string;
  emailVerificationExpires?: Date;
  passwordResetToken?: string;
  passwordResetExpires?: Date;
  preferredLanguage: string;
  favouriteCuisines: string[];
  dietaryPreferences: string[];
  bio?: string;
  explorationHistory: {
    targetType: 'state' | 'city' | 'dish' | 'restaurant';
    targetId: Types.ObjectId;
    title: string;
    slug: string;
    visitedAt: Date;
  }[];
  following: Types.ObjectId[];
  isActive: boolean;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    username: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: /^[a-z0-9_.-]{3,32}$/,
    },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, select: false },
    googleId: { type: String, sparse: true, unique: true },
    avatarUrl: { type: String, default: '' },
    role: {
      type: String,
      enum: ['explorer', 'restaurant_owner', 'local_contributor', 'admin'],
      default: 'explorer',
    },
    isEmailVerified: { type: Boolean, default: false },
    emailVerificationToken: { type: String, select: false },
    emailVerificationExpires: { type: Date, select: false },
    passwordResetToken: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },
    preferredLanguage: {
      type: String,
      enum: ['en', 'hi', 'pa', 'bn', 'ta', 'te', 'gu', 'ml', 'mr', 'kn', 'as'],
      default: 'en',
    },
    favouriteCuisines: [{ type: String, trim: true }],
    dietaryPreferences: [{ type: String, trim: true }],
    bio: { type: String, maxlength: 400, default: '' },
    explorationHistory: [
      {
        targetType: { type: String, enum: ['state', 'city', 'dish', 'restaurant'], required: true },
        targetId: { type: Schema.Types.ObjectId, required: true },
        title: { type: String, required: true },
        slug: { type: String, required: true },
        visitedAt: { type: Date, default: Date.now },
      },
    ],
    following: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    isActive: { type: Boolean, default: true },
    lastLoginAt: { type: Date },
  },
  { timestamps: true, collection: 'users' }
);

userSchema.index({ role: 1, isActive: 1 });
userSchema.index({ name: 'text', username: 'text' });

export const User = mongoose.model<IUser>('User', userSchema);
