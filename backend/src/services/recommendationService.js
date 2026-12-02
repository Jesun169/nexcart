import { Product } from '../models/Product.js';
import { Order } from '../models/Order.js';

/**
 * Content-based recommendation:
 * 1. Look at the categories of products the user has ordered.
 * 2. Score catalog products by (category match + rating + discount).
 * 3. Cold start: return top-rated approved products.
 */
export const getRecommendationsForUser = async (userId, limit = 6) => {
  const base = Product.find({ status: 'approved' });

  if (!userId) {
    return base.sort({ rating: -1, reviewCount: -1 }).limit(limit).lean();
  }

  const orders = await Order.find({ userId }).select('items.productId').lean();
  const productIds = orders.flatMap((o) => o.items.map((i) => i.productId));

  if (productIds.length === 0) {
    return base.sort({ rating: -1, reviewCount: -1 }).limit(limit).lean();
  }

  const purchased = await Product.find({ _id: { $in: productIds } }).select('category').lean();
  const preferredCategories = [...new Set(purchased.map((p) => p.category))];

  const candidates = await Product.find({
    status: 'approved',
    _id: { $nin: productIds },       // exclude already purchased
  }).lean();

  const scored = candidates.map((p) => {
    let score = (p.rating || 0) * 10 + (p.discount || 0);
    if (preferredCategories.includes(p.category)) score += 50;
    return { p, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.p);
};