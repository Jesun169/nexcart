import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    // Clerk is the source of truth for auth.
    // clerkId is the bridge between Clerk's user record and this MongoDB doc.
    clerkId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },

    name: { type: String, required: true, trim: true, maxlength: 80 },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },

    // Roles are mirrored from Clerk's publicMetadata.role.
    // 'user' is the default; 'seller' and 'admin' are set via Clerk Dashboard
    // or via your admin panel (which writes back to Clerk metadata).
    role: {
      type: String,
      enum: ['user', 'seller', 'admin'],
      default: 'user',
      index: true,
    },

    phone: { type: String, default: '', trim: true },

    avatar: { type: String, default: '' },

    sellerStatus: {
      type: String,
      enum: ['none', 'pending', 'approved', 'rejected'],
      default: 'none',
    },

    sellerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Seller', default: null },

    address: {
      street: { type: String, default: '' },
      city: { type: String, default: '' },
      postalCode: { type: String, default: '' },
    },
  },
  { timestamps: true }
);

/**
 * Strip sensitive/internal fields when serialising to JSON.
 * (No password to strip anymore, but keeping the method for consistency.)
 */
userSchema.methods.toSafeJSON = function toSafeJSON() {
  return {
    id: this._id,
    clerkId: this.clerkId,
    name: this.name,
    email: this.email,
    role: this.role,
    phone: this.phone,
    avatar: this.avatar,
    sellerStatus: this.sellerStatus,
    sellerId: this.sellerId,
    address: this.address,
    createdAt: this.createdAt,
  };
};

export const User = mongoose.model('User', userSchema);