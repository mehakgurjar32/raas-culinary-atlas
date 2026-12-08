import mongoose, { Document, Schema, Types } from 'mongoose';

export interface ICartItem {
  menuItem: Types.ObjectId;
  dish?: Types.ObjectId;
  name: string;
  basePriceInr: number;
  selectedVariation?: {
    name: string;
    priceDeltaInr: number;
  };
  selectedAddOns: {
    name: string;
    priceInr: number;
  }[];
  quantity: number;
  unitTotalInr: number;
  lineTotalInr: number;
  specialInstructions?: string;
}

export interface ICart extends Document {
  user: Types.ObjectId;
  restaurant?: Types.ObjectId;
  restaurantName?: string;
  items: ICartItem[];
  subtotalInr: number;
  updatedAt: Date;
  createdAt: Date;
}

const cartSchema = new Schema<ICart>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    restaurant: { type: Schema.Types.ObjectId, ref: 'Restaurant' },
    restaurantName: { type: String },
    items: [
      {
        menuItem: { type: Schema.Types.ObjectId, ref: 'MenuItem', required: true },
        dish: { type: Schema.Types.ObjectId, ref: 'Dish' },
        name: { type: String, required: true },
        basePriceInr: { type: Number, required: true },
        selectedVariation: {
          name: String,
          priceDeltaInr: Number,
        },
        selectedAddOns: [
          {
            name: String,
            priceInr: Number,
          },
        ],
        quantity: { type: Number, required: true, min: 1, max: 50 },
        unitTotalInr: { type: Number, required: true },
        lineTotalInr: { type: Number, required: true },
        specialInstructions: { type: String, maxlength: 240 },
      },
    ],
    subtotalInr: { type: Number, default: 0 },
  },
  { timestamps: true, collection: 'carts' }
);

export const Cart = mongoose.model<ICart>('Cart', cartSchema);
