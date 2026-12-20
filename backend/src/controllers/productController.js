import { Product } from '../models/Product.js';
import { PriceHistory } from '../models/PriceHistory.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/* ── List products ────────────────────────────── */
export const getProducts = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 20,
    category,
    brand,
    search,
    minPrice,
    maxPrice,
    minRating,
    sort = 'newest',
  } = req.query;

  const filter = { status: 'approved' };

  if (category && category !== 'All Categories') filter.category = category;
  if (brand) filter.brand = brand;
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }
  if (minRating) filter.rating = { $gte: Number(minRating) };
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { tags: { $regex: search, $options: 'i' } },
    ];
  }

  const sortMap = {
    newest: { createdAt: -1 },
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    rating: { rating: -1 },
  };
  const sortBy = sortMap[sort] || sortMap.newest;

  const pageNum = Math.max(1, Number(page));
  const limitNum = Math.min(100, Math.max(1, Number(limit)));
  const skip = (pageNum - 1) * limitNum;

  const [items, total] = await Promise.all([
    Product.find(filter).sort(sortBy).skip(skip).limit(limitNum).lean(),
    Product.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: items,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      pages: Math.ceil(total / limitNum),
    },
  });
});

/* ── Distinct categories (for Home + Shop sidebar) ── */
export const getCategories = asyncHandler(async (req, res) => {
  const raw = await Product.distinct('category', { status: 'approved' });
  const categories = raw
    .filter((c) => typeof c === 'string' && c.trim().length > 0)
    .sort();
  res.json({ success: true, data: categories });
});

/* ── Product detail ───────────────────────────── */
export const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).lean();
  if (!product) throw ApiError.notFound('Product not found', 'PRODUCT_NOT_FOUND');

  const priceHistory = await PriceHistory.findOne({ productId: product._id }).lean();

  res.json({
    success: true,
    data: { ...product, priceHistory: priceHistory?.history || [] },
  });
});

/* ── Create product (seller/admin) ────────────── */
export const createProduct = asyncHandler(async (req, res) => {
  const product = await Product.create(req.body);

  await PriceHistory.create({
    productId: product._id,
    history: [{ date: new Date(), price: product.price }],
  });

  res.status(201).json({ success: true, data: product });
});

/* ── Update product ───────────────────────────── */
export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!product) throw ApiError.notFound('Product not found', 'PRODUCT_NOT_FOUND');
  res.json({ success: true, data: product });
});

/* ── Delete product ───────────────────────────── */
export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) throw ApiError.notFound('Product not found', 'PRODUCT_NOT_FOUND');
  await PriceHistory.deleteOne({ productId: product._id });
  res.json({ success: true, message: 'Product deleted' });
});