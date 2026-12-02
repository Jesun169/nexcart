import { Seller } from '../models/Seller.js';
import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { calculateInventoryAnalytics } from '../services/inventoryService.js';

const getSellerOrFail = async (userId) => {
  const seller = await Seller.findOne({ userId });
  if (!seller || seller.status !== 'approved') {
    throw ApiError.forbidden('Seller account not approved', 'NOT_APPROVED_SELLER');
  }
  return seller;
};

export const getSellerDashboard = asyncHandler(async (req, res) => {
  const seller = await getSellerOrFail(req.user._id);

  const [productCount, orders] = await Promise.all([
    Product.countDocuments({ sellerId: seller._id }),
    Order.find({ 'items.sellerId': seller._id }).sort({ createdAt: -1 }).limit(10).lean(),
  ]);

  let grossSales = 0;
  for (const order of orders) {
    for (const item of order.items) {
      if (item.sellerId.toString() === seller._id.toString()) {
        grossSales += item.price * item.quantity;
      }
    }
  }

  const commission = grossSales * (seller.commissionRate || 0.05);
  const net = grossSales - commission;

  const inventory = await calculateInventoryAnalytics(seller._id);

  res.json({
    success: true,
    data: {
      storeName: seller.storeName,
      status: seller.status,
      rating: seller.rating,
      metrics: {
        totalProducts: productCount,
        grossSales,
        platformCommission: Math.round(commission),
        netEarnings: Math.round(net),
        withdrawable: seller.withdrawable || 0,
      },
      inventorySummary: inventory.summary,
      recentOrders: orders,
    },
  });
});

export const getSellerInventory = asyncHandler(async (req, res) => {
  const seller = await getSellerOrFail(req.user._id);
  const report = await calculateInventoryAnalytics(seller._id);
  res.json({ success: true, data: report });
});