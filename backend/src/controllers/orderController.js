import mongoose from 'mongoose';
import { getAuth } from '@clerk/express';
import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { Coupon } from '../models/Coupon.js';
import { Seller } from '../models/Seller.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { calculateOrderRiskScore } from '../services/riskService.js';
import { recordAudit } from '../services/auditService.js';

const SHIPPING_FEE = 120;
const FREE_SHIPPING_THRESHOLD = 10000;

// Valid status transitions — prevents skipping steps (e.g. Pending -> Delivered)
const VALID_TRANSITIONS = {
  Pending: ['Confirmed', 'Cancelled'],
  Confirmed: ['Processing', 'Cancelled'],
  Processing: ['Shipped', 'Cancelled'],
  Shipped: ['Delivered', 'Returned'],
  Delivered: ['Returned'],
  Cancelled: [],
  Returned: []
};

// Helper: pull the current Clerk user out of the request.
// Returns { clerkId, email, name, role } or throws if not signed in.
function readClerkUser(req) {
  const { userId, sessionClaims } = getAuth(req);
  if (!userId) {
    throw ApiError.unauthorized('You must be signed in to do this.', 'NOT_SIGNED_IN');
  }
  const email =
    sessionClaims?.email ||
    sessionClaims?.emailAddress ||
    null;
  const name =
    sessionClaims?.name ||
    sessionClaims?.fullName ||
    sessionClaims?.firstName ||
    'Customer';
  const role =
    sessionClaims?.metadata?.role ||
    sessionClaims?.publicMetadata?.role ||
    'customer';
  return { clerkId: userId, email, name, role };
}

export const createOrder = asyncHandler(async (req, res) => {
  const { items, shippingAddress, paymentMethod, couponCode } = req.body;
  const { clerkId, email: customerEmail, name: customerName } = readClerkUser(req);

  // 1) Load all products in one query.
  const productIds = items.map((i) => i.productId);
  const products = await Product.find({ _id: { $in: productIds } });
  const productMap = new Map(products.map((p) => [p._id.toString(), p]));

  // 2) Validate every item before any write.
  const verifiedItems = [];
  let subtotal = 0;

  for (const item of items) {
    const product = productMap.get(item.productId);
    if (!product || product.status !== 'approved') {
      throw ApiError.badRequest(`Product unavailable: ${item.productId}`, 'PRODUCT_UNAVAILABLE');
    }
    const available = product.stock - (product.reservedStock || 0);
    if (item.quantity > available) {
      throw ApiError.badRequest(
        `Insufficient stock for "${product.name}". Only ${available} left.`,
        'INSUFFICIENT_STOCK'
      );
    }
    subtotal += product.price * item.quantity;

    verifiedItems.push({
      productId: product._id,
      name: product.name,
      variantName: item.variantName,
      price: product.price,
      quantity: item.quantity,
      sellerId: product.sellerId,
      sellerName: product.sellerName,
      image: product.images?.[0] || '',
    });
  }

  // 3) Apply coupon if provided.
  let discount = 0;
  let appliedCoupon = null;
  if (couponCode) {
    const coupon = await Coupon.findOne({
      code: couponCode.toUpperCase(),
      status: 'active',
      expiryDate: { $gte: new Date() },
    });
    if (coupon && subtotal >= coupon.minPurchase) {
      if (coupon.usageLimit != null && coupon.usedCount >= coupon.usageLimit) {
        throw ApiError.badRequest('Coupon usage limit reached', 'COUPON_LIMIT');
      }
      discount =
        coupon.type === 'percentage'
          ? Math.min((subtotal * coupon.discountValue) / 100, coupon.maxDiscount ?? Infinity)
          : coupon.discountValue;

      coupon.usedCount += 1;
      await coupon.save();
      appliedCoupon = coupon.code;
    }
  }

  const shippingFee = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const totalAmount = Math.max(0, subtotal - discount + shippingFee);

  // 4) Risk assessment.
  const risk = await calculateOrderRiskScore({
    customerEmail,
    totalAmount,
    paymentMethod,
    items: verifiedItems,
    userId: clerkId,
  });

  // 5) Atomically reserve stock. If any product fails, abort everything.
  const session = await mongoose.startSession();
  let order;

  try {
    await session.withTransaction(async () => {
      for (const item of verifiedItems) {
        const result = await Product.updateOne(
          {
            _id: item.productId,
            $expr: { $gte: [{ $subtract: ['$stock', '$reservedStock'] }, item.quantity] },
          },
          { $inc: { reservedStock: item.quantity } },
          { session }
        );
        if (result.modifiedCount !== 1) {
          throw ApiError.conflict(
            `Stock changed for "${item.name}". Please try again.`,
            'STOCK_RACE'
          );
        }
      }

      const [created] = await Order.create(
        [
          {
            userId: clerkId,             // Clerk string ID
            customerName,
            customerEmail,
            items: verifiedItems,
            subtotal,
            discount,
            couponCode: appliedCoupon,
            shippingFee,
            totalAmount,
            paymentMethod,
            paymentStatus: paymentMethod === 'COD' ? 'pending' : 'paid',
            transactionId: paymentMethod === 'COD'
              ? null
              : `TRX-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
            orderStatus: 'Confirmed',
            timeline: [
              { status: 'Pending', note: 'Order placed' },
              {
                status: 'Confirmed',
                note: paymentMethod === 'COD' ? 'Order confirmed (COD)' : 'Payment verified',
              },
            ],
            riskScore: risk.riskScore,
            riskLevel: risk.riskLevel,
            riskSignals: risk.riskSignals,
            shippingAddress,
          },
        ],
        { session }
      );
      order = created;
    });
  } finally {
    session.endSession();
  }

  if (risk.riskLevel === 'HIGH') {
    await recordAudit({
      actorId: clerkId,
      actorName: customerName,
      action: 'FLAGGED_HIGH_RISK_ORDER',
      details: `Order ${order._id} scored ${risk.riskScore}/100`,
    });
  }

  res.status(201).json({
    success: true,
    message: 'Order placed successfully.',
    data: order,
  });
});

export const getUserOrders = asyncHandler(async (req, res) => {
  const { clerkId } = readClerkUser(req);
  const orders = await Order.find({ userId: clerkId }).sort({ createdAt: -1 }).lean();
  res.json({ success: true, data: orders });
});

export const getOrderById = asyncHandler(async (req, res) => {
  const { clerkId, role } = readClerkUser(req);
  const order = await Order.findById(req.params.id).lean();
  if (!order) throw ApiError.notFound('Order not found', 'ORDER_NOT_FOUND');

  const isOwner = order.userId === clerkId;      // string compare
  const isAdmin = role === 'admin';

  let isSellerOfOrder = false;
  if (role === 'seller') {
    // Sellers are linked to Clerk via Seller.clerkId (add this field if not present).
    const seller = await Seller.findOne({ clerkId }).select('_id').lean();
    if (seller) {
      isSellerOfOrder = order.items.some(
        (i) => i.sellerId && i.sellerId.toString() === seller._id.toString()
      );
    }
  }

  if (!isOwner && !isAdmin && !isSellerOfOrder) {
    throw ApiError.forbidden('You cannot view this order', 'ORDER_FORBIDDEN');
  }

  res.json({ success: true, data: order });
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, note } = req.body;
  const { clerkId, role } = readClerkUser(req);

  const order = await Order.findById(req.params.id);
  if (!order) throw ApiError.notFound('Order not found', 'ORDER_NOT_FOUND');

  // Sellers can only update orders that contain their items.
  if (role === 'seller') {
    const seller = await Seller.findOne({ clerkId }).select('_id').lean();
    const mine = seller && order.items.some(
      (i) => i.sellerId && i.sellerId.toString() === seller._id.toString()
    );
    if (!mine) throw ApiError.forbidden('Not your order to update', 'NOT_YOUR_ORDER');
  } else if (role !== 'admin') {
    throw ApiError.forbidden('Only sellers and admins can update orders.', 'NOT_ALLOWED');
  }

  // Enforce legal status transitions.
  const allowed = VALID_TRANSITIONS[order.orderStatus] || [];
  if (!allowed.includes(status)) {
    throw ApiError.badRequest(
      `Cannot change status from "${order.orderStatus}" to "${status}".`,
      'INVALID_STATUS_TRANSITION'
    );
  }

  order.orderStatus = status;
  order.timeline.push({ status, note, timestamp: new Date() });

  // Restore inventory on cancel/return.
  if (status === 'Cancelled' || status === 'Returned') {
    for (const item of order.items) {
      await Product.updateOne(
        { _id: item.productId },
        { $inc: { reservedStock: -item.quantity } }
      );
    }
  }

  // COD: mark as paid when delivered.
  if (status === 'Delivered' && order.paymentMethod === 'COD') {
    order.paymentStatus = 'paid';
  }

  await order.save();

  res.json({ success: true, message: `Order updated to ${status}.`, data: order });
});