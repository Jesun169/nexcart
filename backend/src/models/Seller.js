import mongoose from 'mongoose';

const sellerSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },

    storeName: { type: String, required: true, trim: true, maxlength: 120 },

    description: { type: String, default: '', maxlength: 1000 },

    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
      index: true,
    },

    commissionRate: { type: Number, default: 0.05, min: 0, max: 1 },

    rating: { type: Number, default: 5.0, min: 0, max: 5 },

    totalSales: { type: Number, default: 0 },

    withdrawable: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Seller = mongoose.model('Seller', sellerSchema);