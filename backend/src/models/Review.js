import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    userName: { type: String, required: true },
    userAvatar: { type: String, default: '' },

    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, maxlength: 2000 },

    verifiedPurchase: { type: Boolean, default: false },

    sentiment: { type: String, enum: ['positive', 'neutral', 'mixed', 'negative'], default: 'neutral' },
    pros: { type: [String], default: [] },
    cons: { type: [String], default: [] },
  },
  { timestamps: true }
);

// One review per user per product.
reviewSchema.index({ productId: 1, userId: 1 }, { unique: true });

export const Review = mongoose.model('Review', reviewSchema);