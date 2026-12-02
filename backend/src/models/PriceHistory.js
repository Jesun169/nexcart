import mongoose from 'mongoose';

const priceHistorySchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, unique: true, index: true },
    history: [
      {
        date: { type: Date, default: Date.now },
        price: { type: Number, required: true, min: 0 },
      },
    ],
  },
  { timestamps: true }
);

export const PriceHistory = mongoose.model('PriceHistory', priceHistorySchema);