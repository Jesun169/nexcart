import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 200 },
    slug: { type: String, index: true },
    description: { type: String, default: '', maxlength: 5000 },

    category: { type: String, required: true, index: true },
    subcategory: { type: String, default: 'General' },
    brand: { type: String, default: 'Generic', index: true },

    sellerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Seller', required: true, index: true },
    sellerName: { type: String, required: true },

    price: { type: Number, required: true, min: 0 },
    originalPrice: { type: Number, min: 0 },
    discount: { type: Number, default: 0, min: 0, max: 100 },

    stock: { type: Number, required: true, min: 0 },
    reservedStock: { type: Number, default: 0, min: 0 },
    minStockThreshold: { type: Number, default: 5 },

    images: { type: [String], default: [] },
    specifications: { type: Map, of: String, default: {} },
    tags: { type: [String], default: [], index: true },

    variants: [
      {
        name: String,
        price: Number,
        stock: Number,
      },
    ],

    rating: { type: Number, default: 5.0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0 },

    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'approved',
      index: true,
    },
  },
  { timestamps: true }
);

// Compound index for the main catalog query.
productSchema.index({ status: 1, category: 1, price: 1 });

export const Product = mongoose.model('Product', productSchema);