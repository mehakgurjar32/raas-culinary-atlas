import mongoose, { Document, Schema, Types } from 'mongoose';

export type OrderStatus =
  | 'placed'
  | 'confirmed'
  | 'preparing'
  | 'ready_for_pickup'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export interface IOrder extends Document {
  orderNumber: string;
  user: Types.ObjectId;
  restaurant: Types.ObjectId;
  restaurantName: string;
  fulfillmentType: 'delivery' | 'pickup';
  deliveryAddress?: {
    recipientName: string;
    phone: string;
    line1: string;
    line2?: string;
    city: string;
    state: string;
    pincode: string;
  };
  items: {
    menuItem: Types.ObjectId;
    dish?: Types.ObjectId;
    name: string;
    quantity: number;
    unitPriceInr: number;
    selectedVariation?: string;
    selectedAddOns: string[];
    lineTotalInr: number;
    specialInstructions?: string;
  }[];
  pricing: {
    subtotalInr: number;
    deliveryFeeInr: number;
    taxesInr: number;
    totalInr: number;
  };
  status: OrderStatus;
  statusTimeline: {
    status: OrderStatus;
    note: string;
    updatedBy?: Types.ObjectId;
    timestamp: Date;
  }[];
  payment?: Types.ObjectId;
  paymentStatus: 'pending' | 'paid' | 'sandbox_paid' | 'failed' | 'refunded';
  cancellationPolicyNote: string;
  cancellationReason?: string;
  idempotencyKey: string;
  createdAt: Date;
  updatedAt: Date;
}

const orderSchema = new Schema<IOrder>(
  {
    orderNumber: { type: String, required: true, unique: true },
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    restaurant: { type: Schema.Types.ObjectId, ref: 'Restaurant', required: true },
    restaurantName: { type: String, required: true },
    fulfillmentType: { type: String, enum: ['delivery', 'pickup'], required: true },
    deliveryAddress: {
      recipientName: String,
      phone: String,
      line1: String,
      line2: String,
      city: String,
      state: String,
      pincode: String,
    },
    items: [
      {
        menuItem: { type: Schema.Types.ObjectId, ref: 'MenuItem', required: true },
        dish: { type: Schema.Types.ObjectId, ref: 'Dish' },
        name: { type: String, required: true },
        quantity: { type: Number, required: true, min: 1 },
        unitPriceInr: { type: Number, required: true },
        selectedVariation: String,
        selectedAddOns: [String],
        lineTotalInr: { type: Number, required: true },
        specialInstructions: String,
      },
    ],
    pricing: {
      subtotalInr: { type: Number, required: true },
      deliveryFeeInr: { type: Number, required: true, default: 0 },
      taxesInr: { type: Number, required: true, default: 0 },
      totalInr: { type: Number, required: true },
    },
    status: {
      type: String,
      enum: ['placed', 'confirmed', 'preparing', 'ready_for_pickup', 'out_for_delivery', 'delivered', 'cancelled'],
      default: 'placed',
    },
    statusTimeline: [
      {
        status: {
          type: String,
          enum: ['placed', 'confirmed', 'preparing', 'ready_for_pickup', 'out_for_delivery', 'delivered', 'cancelled'],
          required: true,
        },
        note: { type: String, required: true },
        updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
        timestamp: { type: Date, default: Date.now },
      },
    ],
    payment: { type: Schema.Types.ObjectId, ref: 'Payment' },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'sandbox_paid', 'failed', 'refunded'],
      default: 'pending',
    },
    cancellationPolicyNote: {
      type: String,
      default: 'Orders may be cancelled before the kitchen begins preparation (status: placed or confirmed).',
    },
    cancellationReason: String,
    idempotencyKey: { type: String, required: true, unique: true },
  },
  { timestamps: true, collection: 'orders' }
);

orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ restaurant: 1, status: 1, createdAt: -1 });

export const Order = mongoose.model<IOrder>('Order', orderSchema);
