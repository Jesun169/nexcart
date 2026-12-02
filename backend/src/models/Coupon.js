import mongoose from 'mongoose';

const couponSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true, index: true },
    type: { type: String, enum: ['percentage', 'fixed'], required: true },
    discountValue: { type: Number, required: true, min: 0 },
    maxDiscount: { type: Number, default: null },
    minPurchase: { type: Number, default: 0, min: 0 },
    usageLimit: { type: Number, default: null },
    usedCount: { type: Number, default: 0, min: 0 },
    expiryDate: { type: Date, required: true },
    status: { type: String, enum: ['active', 'expired', 'disabled'], default: 'active', index: true },
  },
  { timestamps: true }
);

export const Coupon = mongoose.model('Coupon', couponSchema);