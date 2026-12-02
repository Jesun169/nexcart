import { Review } from '../models/Review.js';
import { Product } from '../models/Product.js';
import { Order } from '../models/Order.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { analyzeReviewSentiment } from '../services/sentimentService.js';

export const addReview = asyncHandler(async (req, res) => {
  const { productId, rating, comment } = req.body;
  const userId = req.user._id;

  const product = await Product.findById(productId);
  if (!product) throw ApiError.notFound('Product not found', 'PRODUCT_NOT_FOUND');

  const existing = await Review.findOne({ productId, userId });
  if (existing) throw ApiError.conflict('You have already reviewed this product', 'ALREADY_REVIEWED');

  const purchased = await Order.exists({
    userId,
    'items.productId': productId,
    orderStatus: { $nin: ['Cancelled'] },
  });

  const sentiment = analyzeReviewSentiment(comment, rating);

  const review = await Review.create({
    productId,
    userId,
    userName: req.user.name,
    userAvatar: req.user.avatar,
    rating,
    comment,
    verifiedPurchase: Boolean(purchased),
    sentiment: sentiment.sentiment,
    pros: sentiment.pros,
    cons: sentiment.cons,
  });

  const [agg] = await Review.aggregate([
    { $match: { productId: product._id } },
    { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);

  product.rating = agg ? Number(agg.avg.toFixed(1)) : 5;
  product.reviewCount = agg ? agg.count : 0;
  await product.save();

  res.status(201).json({
    success: true,
    message: 'Review submitted.',
    data: review,
  });
});

export const getProductReviews = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const reviews = await Review.find({ productId }).sort({ createdAt: -1 }).lean();

  const summary = {
    total: reviews.length,
    positive: reviews.filter((r) => r.sentiment === 'positive').length,
    mixed: reviews.filter((r) => r.sentiment === 'mixed').length,
    negative: reviews.filter((r) => r.sentiment === 'negative').length,
    neutral: reviews.filter((r) => r.sentiment === 'neutral').length,
    topPros: [...new Set(reviews.flatMap((r) => r.pros))].slice(0, 8),
    topCons: [...new Set(reviews.flatMap((r) => r.cons))].slice(0, 8),
  };

  res.json({ success: true, data: { reviews, sentimentSummary: summary } });
});