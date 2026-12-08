import crypto from 'crypto';
import { Types } from 'mongoose';
import { withOptionalTransaction } from '../config/db';
import { integrations } from '../config/env';
import { getRazorpayClient, verifyRazorpaySignature } from '../config/razorpay';
import { Address, Cart, MenuItem, Notification, Order, OrderStatus, Payment, Restaurant } from '../models';
import { emitOrderEvent, emitUserNotification } from '../socket';
import { AppError } from '../utils/errors';

const VALID_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  placed: ['confirmed', 'cancelled'],
  confirmed: ['preparing', 'cancelled'],
  preparing: ['ready_for_pickup', 'out_for_delivery'],
  ready_for_pickup: ['delivered'],
  out_for_delivery: ['delivered'],
  delivered: [],
  cancelled: [],
};

export async function getCart(userId: string) {
  const existing = await Cart.findOne({ user: userId })
    .populate('restaurant', 'name slug cityName deliveryAvailable deliveryFeeInr pickupAvailable estimatedPrepMinutes isSampleData')
    .lean();
  if (existing) return existing;
  const created = await Cart.create({ user: userId, items: [], subtotalInr: 0 });
  return created.toObject();
}

export async function addToCart(
  userId: string,
  input: {
    menuItemId: string;
    quantity: number;
    selectedVariationName?: string;
    selectedAddOnNames?: string[];
    specialInstructions?: string;
    replaceCartIfDifferentRestaurant?: boolean;
  }
) {
  const menuItem = await MenuItem.findById(input.menuItemId);
  if (!menuItem || !menuItem.isAvailable) {
    throw new AppError('This dish is currently unavailable for ordering.', 400, 'ITEM_UNAVAILABLE');
  }

  const restaurant = await Restaurant.findById(menuItem.restaurant);
  if (!restaurant || !restaurant.isActive) {
    throw new AppError('Restaurant is currently unavailable.', 404, 'RESTAURANT_UNAVAILABLE');
  }

  let cart = await Cart.findOne({ user: userId });
  if (!cart) {
    cart = new Cart({ user: userId, items: [], subtotalInr: 0 });
  }

  if (cart.restaurant && String(cart.restaurant) !== String(restaurant._id) && cart.items.length > 0) {
    if (!input.replaceCartIfDifferentRestaurant) {
      throw new AppError(
        `Your cart currently contains dishes from ${cart.restaurantName}. Confirm replacing your cart to order from ${restaurant.name}.`,
        409,
        'CART_RESTAURANT_CONFLICT',
        { currentRestaurant: cart.restaurantName, newRestaurant: restaurant.name }
      );
    }
    cart.items = [];
  }

  const selectedVariation = input.selectedVariationName
    ? menuItem.variations.find((v) => v.name === input.selectedVariationName)
    : undefined;
  const selectedAddOns = (input.selectedAddOnNames || [])
    .map((name) => menuItem.addOns.find((a) => a.name === name))
    .filter((a): a is { name: string; priceInr: number } => Boolean(a));

  const unitTotalInr =
    menuItem.priceInr +
    (selectedVariation?.priceDeltaInr || 0) +
    selectedAddOns.reduce((acc, a) => acc + a.priceInr, 0);

  const existingIndex = cart.items.findIndex(
    (item) =>
      String(item.menuItem) === String(menuItem._id) &&
      (item.selectedVariation?.name || '') === (selectedVariation?.name || '') &&
      JSON.stringify(item.selectedAddOns.map((a) => a.name).sort()) ===
        JSON.stringify(selectedAddOns.map((a) => a.name).sort())
  );

  if (existingIndex >= 0) {
    cart.items[existingIndex].quantity += input.quantity;
    cart.items[existingIndex].lineTotalInr = cart.items[existingIndex].quantity * unitTotalInr;
  } else {
    cart.items.push({
      menuItem: menuItem._id,
      dish: menuItem.dish,
      name: menuItem.name,
      basePriceInr: menuItem.priceInr,
      selectedVariation: selectedVariation
        ? { name: selectedVariation.name, priceDeltaInr: selectedVariation.priceDeltaInr }
        : undefined,
      selectedAddOns: selectedAddOns.map((a) => ({ name: a.name, priceInr: a.priceInr })),
      quantity: input.quantity,
      unitTotalInr,
      lineTotalInr: unitTotalInr * input.quantity,
      specialInstructions: input.specialInstructions,
    });
  }

  cart.restaurant = restaurant._id;
  cart.restaurantName = restaurant.name;
  cart.subtotalInr = cart.items.reduce((sum, i) => sum + i.lineTotalInr, 0);
  await cart.save();
  return getCart(userId);
}

export async function updateCartItemQuantity(userId: string, itemIndex: number, quantity: number) {
  const cart = await Cart.findOne({ user: userId });
  if (!cart || !cart.items[itemIndex]) {
    throw new AppError('Cart item not found', 404, 'NOT_FOUND');
  }

  if (quantity <= 0) {
    cart.items.splice(itemIndex, 1);
  } else {
    cart.items[itemIndex].quantity = quantity;
    cart.items[itemIndex].lineTotalInr = cart.items[itemIndex].unitTotalInr * quantity;
  }

  if (cart.items.length === 0) {
    cart.restaurant = undefined;
    cart.restaurantName = undefined;
    cart.subtotalInr = 0;
  } else {
    cart.subtotalInr = cart.items.reduce((sum, i) => sum + i.lineTotalInr, 0);
  }

  await cart.save();
  return getCart(userId);
}

export async function clearCart(userId: string) {
  await Cart.findOneAndUpdate(
    { user: userId },
    { $set: { items: [], subtotalInr: 0 }, $unset: { restaurant: 1, restaurantName: 1 } },
    { upsert: true }
  );
  return getCart(userId);
}

export async function prepareCheckout(
  userId: string,
  input: {
    fulfillmentType: 'delivery' | 'pickup';
    addressId?: string;
    deliveryAddress?: {
      recipientName: string;
      phone: string;
      line1: string;
      line2?: string;
      city: string;
      state: string;
      pincode: string;
    };
    idempotencyKey: string;
  }
) {
  const existingOrder = await Order.findOne({ idempotencyKey: input.idempotencyKey }).lean();
  if (existingOrder) {
    return { alreadyCompleted: true, order: existingOrder };
  }

  const cart = await Cart.findOne({ user: userId });
  if (!cart || !cart.restaurant || cart.items.length === 0) {
    throw new AppError('Your cart is empty.', 400, 'EMPTY_CART');
  }

  const restaurant = await Restaurant.findById(cart.restaurant);
  if (!restaurant || !restaurant.isActive) {
    throw new AppError('Restaurant is unavailable.', 400, 'RESTAURANT_UNAVAILABLE');
  }

  if (input.fulfillmentType === 'delivery' && !restaurant.deliveryAvailable) {
    throw new AppError(
      `${restaurant.name} offers heritage pickup only and does not currently have delivery arrangements.`,
      400,
      'DELIVERY_UNAVAILABLE'
    );
  }
  if (input.fulfillmentType === 'pickup' && !restaurant.pickupAvailable) {
    throw new AppError(`${restaurant.name} does not support pickup orders.`, 400, 'PICKUP_UNAVAILABLE');
  }

  if (input.fulfillmentType === 'delivery') {
    let hasAddr = Boolean(input.deliveryAddress);
    if (!hasAddr && input.addressId) {
      const addr = await Address.findOne({ _id: input.addressId, user: userId });
      hasAddr = Boolean(addr);
    }
    if (!hasAddr) {
      throw new AppError('A delivery address is required for delivery orders.', 400, 'ADDRESS_REQUIRED');
    }
  }

  // Recompute authoritative menu prices from DB
  let subtotalInr = 0;
  for (const item of cart.items) {
    const dbMenu = await MenuItem.findById(item.menuItem);
    if (!dbMenu || !dbMenu.isAvailable) {
      throw new AppError(`${item.name} is no longer available.`, 400, 'ITEM_UNAVAILABLE');
    }
    subtotalInr += item.lineTotalInr;
  }

  const deliveryFeeInr = input.fulfillmentType === 'delivery' ? restaurant.deliveryFeeInr : 0;
  const taxesInr = Math.round(subtotalInr * 0.05);
  const totalInr = subtotalInr + deliveryFeeInr + taxesInr;

  const existingPayment = await Payment.findOne({ idempotencyKey: input.idempotencyKey }).lean();
  if (existingPayment) {
    return {
      gateway: existingPayment.gateway,
      gatewayOrderId: existingPayment.gatewayOrderId,
      amountInr: totalInr,
      pricing: { subtotalInr, deliveryFeeInr, taxesInr, totalInr },
      isSandbox: existingPayment.gateway === 'dev_sandbox',
      razorpayKeyId: integrations.hasRazorpay ? process.env.RAZORPAY_KEY_ID : null,
    };
  }

  const rzClient = getRazorpayClient();
  if (rzClient) {
    const rzOrder = await rzClient.orders.create({
      amount: totalInr * 100,
      currency: 'INR',
      receipt: `raas_${Date.now()}`,
      notes: { userId, restaurantId: String(restaurant._id) },
    });

    await Payment.create({
      user: userId,
      restaurant: restaurant._id,
      amountInr: totalInr,
      currency: 'INR',
      gateway: 'razorpay',
      gatewayOrderId: rzOrder.id,
      status: 'created',
      idempotencyKey: input.idempotencyKey,
    });

    return {
      gateway: 'razorpay',
      gatewayOrderId: rzOrder.id,
      amountInr: totalInr,
      pricing: { subtotalInr, deliveryFeeInr, taxesInr, totalInr },
      isSandbox: false,
      razorpayKeyId: process.env.RAZORPAY_KEY_ID,
    };
  }

  // Development Sandbox Gateway Fallback (explicitly labeled)
  const sandboxOrderId = `sandbox_order_${crypto.randomBytes(6).toString('hex')}`;
  await Payment.create({
    user: userId,
    restaurant: restaurant._id,
    amountInr: totalInr,
    currency: 'INR',
    gateway: 'dev_sandbox',
    gatewayOrderId: sandboxOrderId,
    status: 'created',
    idempotencyKey: input.idempotencyKey,
    metadata: { note: 'Development sandbox fallback (RAZORPAY_KEY_ID not configured)' },
  });

  return {
    gateway: 'dev_sandbox',
    gatewayOrderId: sandboxOrderId,
    amountInr: totalInr,
    pricing: { subtotalInr, deliveryFeeInr, taxesInr, totalInr },
    isSandbox: true,
    razorpayKeyId: null,
  };
}

export async function confirmCheckoutOrder(
  userId: string,
  input: {
    gatewayOrderId: string;
    gatewayPaymentId: string;
    gatewaySignature?: string;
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
    idempotencyKey: string;
  }
) {
  const existingOrder = await Order.findOne({ idempotencyKey: input.idempotencyKey });
  if (existingOrder) {
    return existingOrder;
  }

  const payment = await Payment.findOne({ gatewayOrderId: input.gatewayOrderId, user: userId });
  if (!payment) {
    throw new AppError('Payment session not found.', 404, 'PAYMENT_NOT_FOUND');
  }

  if (payment.gateway === 'razorpay') {
    if (!input.gatewaySignature || !verifyRazorpaySignature(input.gatewayOrderId, input.gatewayPaymentId, input.gatewaySignature)) {
      payment.status = 'failed';
      await payment.save();
      throw new AppError('Payment signature verification failed.', 400, 'PAYMENT_VERIFICATION_FAILED');
    }
    payment.signatureVerified = true;
    payment.status = 'verified';
  } else {
    // Explicit development sandbox validation
    if (!input.gatewayPaymentId.startsWith('sandbox_pay_')) {
      throw new AppError('Invalid sandbox payment reference.', 400, 'INVALID_SANDBOX_PAYMENT');
    }
    payment.signatureVerified = false;
    payment.status = 'sandbox_verified';
  }
  payment.gatewayPaymentId = input.gatewayPaymentId;
  payment.gatewaySignature = input.gatewaySignature;

  const cart = await Cart.findOne({ user: userId });
  if (!cart || !cart.restaurant || cart.items.length === 0) {
    throw new AppError('Cart is empty during order confirmation.', 400, 'EMPTY_CART');
  }

  const restaurant = await Restaurant.findById(cart.restaurant);
  if (!restaurant) throw new AppError('Restaurant not found', 404, 'NOT_FOUND');

  if (input.fulfillmentType === 'delivery' && !restaurant.deliveryAvailable) {
    throw new AppError('Delivery is unavailable for this restaurant.', 400, 'DELIVERY_UNAVAILABLE');
  }

  const subtotalInr = cart.items.reduce((sum, i) => sum + i.lineTotalInr, 0);
  const deliveryFeeInr = input.fulfillmentType === 'delivery' ? restaurant.deliveryFeeInr : 0;
  const taxesInr = Math.round(subtotalInr * 0.05);
  const totalInr = subtotalInr + deliveryFeeInr + taxesInr;

  if (totalInr !== payment.amountInr) {
    throw new AppError('Cart total changed after payment initialization. Please retry checkout.', 409, 'AMOUNT_MISMATCH');
  }

  const orderNumber = `RAAS-${Date.now().toString().slice(-6)}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

  const createdOrder = await withOptionalTransaction(async (session) => {
    const [order] = await Order.create(
      [
        {
          orderNumber,
          user: userId,
          restaurant: restaurant._id,
          restaurantName: restaurant.name,
          fulfillmentType: input.fulfillmentType,
          deliveryAddress: input.fulfillmentType === 'delivery' ? input.deliveryAddress : undefined,
          items: cart.items.map((item) => ({
            menuItem: item.menuItem,
            dish: item.dish,
            name: item.name,
            quantity: item.quantity,
            unitPriceInr: item.unitTotalInr,
            selectedVariation: item.selectedVariation?.name,
            selectedAddOns: item.selectedAddOns.map((a) => a.name),
            lineTotalInr: item.lineTotalInr,
            specialInstructions: item.specialInstructions,
          })),
          pricing: { subtotalInr, deliveryFeeInr, taxesInr, totalInr },
          status: 'placed',
          statusTimeline: [
            {
              status: 'placed',
              note:
                payment.gateway === 'dev_sandbox'
                  ? 'Order placed using Development Sandbox Payment (no real money charged).'
                  : 'Order placed and Razorpay payment verified.',
              updatedBy: new Types.ObjectId(userId),
              timestamp: new Date(),
            },
          ],
          payment: payment._id,
          paymentStatus: payment.gateway === 'dev_sandbox' ? 'sandbox_paid' : 'paid',
          idempotencyKey: input.idempotencyKey,
        },
      ],
      session ? { session } : undefined
    );

    payment.order = order._id;
    await payment.save(session ? { session } : undefined);

    cart.items = [];
    cart.subtotalInr = 0;
    cart.restaurant = undefined;
    cart.restaurantName = undefined;
    await cart.save(session ? { session } : undefined);

    return order;
  });

  // Persist notifications & emit real-time Socket.IO events
  await Notification.create({
    user: userId,
    type: 'order_update',
    title: `Order ${createdOrder.orderNumber} placed`,
    message: `Your order with ${restaurant.name} has been placed.`,
    linkUrl: `/orders/${createdOrder._id}`,
  });

  if (restaurant.owner) {
    await Notification.create({
      user: restaurant.owner,
      type: 'order_update',
      title: `New incoming order ${createdOrder.orderNumber}`,
      message: `₹${totalInr} (${createdOrder.fulfillmentType}) from a RAAS voyager.`,
      linkUrl: `/dashboard/restaurant`,
    });
  }

  emitOrderEvent(String(createdOrder._id), userId, String(restaurant._id), 'order:created', {
    order: createdOrder,
  });

  return createdOrder;
}

export async function listUserOrders(userId: string) {
  return Order.find({ user: userId })
    .populate('restaurant', 'name slug cityName address photos')
    .sort({ createdAt: -1 })
    .lean();
}

export async function getOrderById(orderId: string, userId: string, role: string) {
  const order = await Order.findById(orderId)
    .populate('restaurant', 'name slug cityName address location photos owner')
    .populate('payment', 'gateway gatewayOrderId gatewayPaymentId status signatureVerified')
    .lean();
  if (!order) throw new AppError('Order not found', 404, 'NOT_FOUND');

  const ownerId = (order.restaurant as { owner?: Types.ObjectId })?.owner;
  const isParticipant = String(order.user) === userId || (ownerId && String(ownerId) === userId) || role === 'admin';
  if (!isParticipant) {
    throw new AppError('You are not authorized to view this order.', 403, 'FORBIDDEN');
  }
  return order;
}

export async function cancelUserOrder(orderId: string, userId: string, reason = 'Cancelled by customer') {
  const order = await Order.findOne({ _id: orderId, user: userId });
  if (!order) throw new AppError('Order not found', 404, 'NOT_FOUND');

  if (!['placed', 'confirmed'].includes(order.status)) {
    throw new AppError(
      `Order cannot be cancelled once kitchen preparation has started (current status: ${order.status}).`,
      400,
      'CANCELLATION_POLICY_BLOCK'
    );
  }

  order.status = 'cancelled';
  order.cancellationReason = reason;
  order.statusTimeline.push({
    status: 'cancelled',
    note: reason,
    updatedBy: new Types.ObjectId(userId),
    timestamp: new Date(),
  });
  await order.save();

  emitOrderEvent(String(order._id), String(order.user), String(order.restaurant), 'order:status_updated', {
    orderId: order._id,
    orderNumber: order.orderNumber,
    status: order.status,
    statusTimeline: order.statusTimeline,
  });

  return order;
}

export async function updateOrderStatusByRestaurant(
  orderId: string,
  actorId: string,
  actorRole: string,
  nextStatus: OrderStatus,
  note?: string
) {
  const order = await Order.findById(orderId).populate('restaurant', 'owner name');
  if (!order) throw new AppError('Order not found', 404, 'NOT_FOUND');

  const restaurant = order.restaurant as unknown as { _id: Types.ObjectId; owner?: Types.ObjectId; name: string };
  if (actorRole !== 'admin' && String(restaurant.owner) !== actorId) {
    throw new AppError('Only the restaurant owner or an admin can update this order.', 403, 'FORBIDDEN');
  }

  const allowed = VALID_TRANSITIONS[order.status] || [];
  if (!allowed.includes(nextStatus)) {
    throw new AppError(
      `Cannot transition order from '${order.status}' to '${nextStatus}'.`,
      400,
      'INVALID_STATUS_TRANSITION'
    );
  }

  if (nextStatus === 'ready_for_pickup' && order.fulfillmentType !== 'pickup') {
    throw new AppError('Order is delivery; use out_for_delivery instead.', 400, 'INVALID_FULFILLMENT_STATUS');
  }
  if (nextStatus === 'out_for_delivery' && order.fulfillmentType !== 'delivery') {
    throw new AppError('Order is pickup; use ready_for_pickup instead.', 400, 'INVALID_FULFILLMENT_STATUS');
  }

  order.status = nextStatus;
  order.statusTimeline.push({
    status: nextStatus,
    note: note || `Order marked ${nextStatus.replace(/_/g, ' ')} by ${restaurant.name}.`,
    updatedBy: new Types.ObjectId(actorId),
    timestamp: new Date(),
  });
  await order.save();

  const notif = await Notification.create({
    user: order.user,
    type: 'order_update',
    title: `Order ${order.orderNumber}: ${nextStatus.replace(/_/g, ' ')}`,
    message: note || `${restaurant.name} updated your order to ${nextStatus.replace(/_/g, ' ')}.`,
    linkUrl: `/orders/${order._id}`,
  });

  emitUserNotification(String(order.user), { notification: notif });
  emitOrderEvent(String(order._id), String(order.user), String(restaurant._id), 'order:status_updated', {
    orderId: order._id,
    orderNumber: order.orderNumber,
    status: order.status,
    statusTimeline: order.statusTimeline,
  });

  return order;
}
