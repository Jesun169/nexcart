import { Product } from '../models/Product.js';
import { Seller } from '../models/Seller.js';
import { PriceHistory } from '../models/PriceHistory.js';
import { Review } from '../models/Review.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { recordAudit } from '../services/auditService.js';
import { parseNaturalLanguageQuery } from '../services/nlpService.js';

export const getProducts = asyncHandler(async (req, res) => {
  const { category, brand, minPrice, maxPrice, rating, search, sellerId, sort, page, limit } = req.query;

  const filter = { status: 'approved' };

  if (category) filter.category = category;
  if (brand) filter.brand = brand;
  if (sellerId) filter.sellerId = sellerId;

  if (minPrice != null || maxPrice != null) {
    filter.price = {};
    if (minPrice != null) filter.price.$gte = minPrice;
    if (maxPrice != null) filter.price.$lte = maxPrice;
  }

  if (rating != null) filter.rating = { $gte: rating };

  if (search) {
    // Text search on name, description, brand, tags.
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { brand: { $regex: search, $options: 'i' } },
      { tags: { $regex: search, $options: 'i' } },
    ];
  }

  const sortMap = {
    newest: { createdAt: -1 },
    'price-low': { price: 1 },
    'price-high': { price: -1 },
    rating: { rating: -1 },
  };

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    Product.find(filter).sort(sortMap[sort] || sortMap.newest).skip(skip).limit(limit).lean(),
    Product.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: items,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

export const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).lean();
  if (!product) throw ApiError.notFound('Product not found', 'PRODUCT_NOT_FOUND');

  const [priceHistory, reviews, related] = await Promise.all([
    PriceHistory.findOne({ productId: product._id }).lean(),
    Review.find({ productId: product._id }).sort({ createdAt: -1 }).limit(50).lean(),
    Product.find({
      category: product.category,
      _id: { $ne: product._id },
      status: 'approved',
    }).limit(4).lean(),
  ]);

  res.json({
    success: true,
    data: {
      ...product,
      priceHistory: priceHistory?.history || [],
      reviews,
      relatedProducts: related,
    },
  });
});

export const createProduct = asyncHandler(async (req, res) => {
  const user = req.user;

  // Seller must have an approved seller profile.
  const seller = await Seller.findOne({
    userId: user._id,
    status: 'approved',
  });

  if (!seller) throw ApiError.forbidden('Only approved sellers can create products', 'NOT_APPROVED_SELLER');

  const { price, originalPrice, ...rest } = req.body;

  const product = await Product.create({
    ...rest,
    price,
    originalPrice: originalPrice ?? price,
    discount: originalPrice ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0,
    sellerId: seller._id,
    sellerName: seller.storeName,
    slug: rest.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
  });

  await PriceHistory.create({
    productId: product._id,
    history: [{ date: new Date(), price: product.price }],
  });

  await recordAudit({
    actorId: user._id,
    actorName: user.name,
    action: 'PRODUCT_CREATED',
    details: `Created "${product.name}" (৳${product.price})`,
  });

  res.status(201).json({
    success: true,
    message: 'Product created and published.',
    data: product,
  });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw ApiError.notFound('Product not found', 'PRODUCT_NOT_FOUND');

  // Ownership: seller must own this product, or user must be admin.
  const owns = await Seller.exists({ _id: product.sellerId, userId: req.user._id });
  if (!owns && req.user.role !== 'admin') {
    throw ApiError.forbidden('You do not own this product', 'NOT_OWNER');
  }

  // Explicitly allow only editable fields. Never `Object.assign` user input.
  const allowed = ['name', 'description', 'category', 'subcategory', 'brand', 'price', 'originalPrice', 'stock', 'images', 'tags', 'specifications', 'variants'];
  const updates = {};
  for (const key of allowed) {
    if (key in req.body) updates[key] = req.body[key];
  }

  const oldPrice = product.price;
  Object.assign(product, updates);

  if (updates.originalPrice) {
    product.discount = Math.round(((updates.originalPrice - product.price) / updates.originalPrice) * 100);
  }

  await product.save();

  if (updates.price != null && updates.price !== oldPrice) {
    await PriceHistory.updateOne(
      { productId: product._id },
      { $push: { history: { date: new Date(), price: updates.price } } },
      { upsert: true }
    );
  }

  res.json({ success: true, message: 'Product updated.', data: product });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw ApiError.notFound('Product not found', 'PRODUCT_NOT_FOUND');

  const owns = await Seller.exists({ _id: product.sellerId, userId: req.user._id });
  if (!owns && req.user.role !== 'admin') {
    throw ApiError.forbidden('You do not own this product', 'NOT_OWNER');
  }

  await product.deleteOne();

  await recordAudit({
    actorId: req.user._id,
    actorName: req.user.name,
    action: 'PRODUCT_DELETED',
    details: `Deleted "${product.name}"`,
  });

  res.json({ success: true, message: `Deleted "${product.name}".` });
});