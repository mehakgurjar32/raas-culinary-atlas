import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IPayment extends Document {
  user: Types.ObjectId;
  order?: Types.ObjectId;
  restaurant: Types.ObjectId;
  amountInr: number;
  currency: string;
  gateway: 'razorpay' | 'dev_sandbox';
  gatewayOrderId: string;
  gatewayPaymentId?: string;
  gatewaySignature?: string;
  signatureVerified: boolean;
  status: 'created' | 'verified' | 'sandbox_verified' | 'failed' | 'refunded';
  idempotencyKey: string;
  metadata?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const paymentSchema = new Schema<IPayment>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    order: { type: Schema.Types.ObjectId, ref: 'Order' },
    restaurant: { type: Schema.Types.ObjectId, ref: 'Restaurant', required: true },
    amountInr: { type: Number, required: true, min: 1 },
    currency: { type: String, default: 'INR' },
    gateway: { type: String, enum: ['razorpay', 'dev_sandbox'], required: true },
    gatewayOrderId: { type: String, required: true, unique: true },
    gatewayPaymentId: { type: String },
    gatewaySignature: { type: String },
    signatureVerified: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ['created', 'verified', 'sandbox_verified', 'failed', 'refunded'],
      default: 'created',
    },
    idempotencyKey: { type: String, required: true, unique: true },
    metadata: { type: Schema.Types.Mixed },
  },
  { timestamps: true, collection: 'payments' }
);

paymentSchema.index({ user: 1, createdAt: -1 });
paymentSchema.index({ order: 1 });

export const Payment = mongoose.model<IPayment>('Payment', paymentSchema);
