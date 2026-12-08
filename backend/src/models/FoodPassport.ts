import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IPassportStamp {
  stampCode: string;
  title: string;
  subtitle: string;
  regionName: string;
  stampType: 'city' | 'state' | 'dish' | 'trail' | 'milestone';
  targetId?: Types.ObjectId;
  motif: string;
  earnedAt: Date;
}

export interface IFoodPassport extends Document {
  user: Types.ObjectId;
  passportNumber: string;
  stamps: IPassportStamp[];
  visitedStates: Types.ObjectId[];
  visitedCities: Types.ObjectId[];
  dishesTried: Types.ObjectId[];
  completedTrails: Types.ObjectId[];
  achievements: {
    code: string;
    title: string;
    description: string;
    unlockedAt: Date;
  }[];
  culinaryRank: string;
  createdAt: Date;
  updatedAt: Date;
}

const foodPassportSchema = new Schema<IFoodPassport>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    passportNumber: { type: String, required: true, unique: true },
    stamps: [
      {
        stampCode: { type: String, required: true },
        title: { type: String, required: true },
        subtitle: { type: String, required: true },
        regionName: { type: String, required: true },
        stampType: { type: String, enum: ['city', 'state', 'dish', 'trail', 'milestone'], required: true },
        targetId: { type: Schema.Types.ObjectId },
        motif: { type: String, default: 'lotus' },
        earnedAt: { type: Date, default: Date.now },
      },
    ],
    visitedStates: [{ type: Schema.Types.ObjectId, ref: 'State' }],
    visitedCities: [{ type: Schema.Types.ObjectId, ref: 'City' }],
    dishesTried: [{ type: Schema.Types.ObjectId, ref: 'Dish' }],
    completedTrails: [{ type: Schema.Types.ObjectId, ref: 'FoodTrail' }],
    achievements: [
      {
        code: { type: String, required: true },
        title: { type: String, required: true },
        description: { type: String, required: true },
        unlockedAt: { type: Date, default: Date.now },
      },
    ],
    culinaryRank: { type: String, default: 'Apprentice Voyager' },
  },
  { timestamps: true, collection: 'foodPassports' }
);

export const FoodPassport = mongoose.model<IFoodPassport>('FoodPassport', foodPassportSchema);
