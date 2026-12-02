import { User } from '../models/User.js';
import { Seller } from '../models/Seller.js';
import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { AuditLog } from '../models/AuditLog.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { recordAudit } from '../services/auditService.js';

export const getAdminOverview = asyncHandler(async (req, res) => {
  const [totalOrders, totalUsers, totalSellers, totalProducts, pendingSellers, suspiciousOrders, revenueAgg] =
    await Promise.all([
      Order.countDocuments(),
      User.countDocuments(),
      Seller.countDocuments({ status: 'approved' }),
      Product.countDocuments(),
      Seller.find({ status: 'pending' }).populate('userId', 'name email').lean(),
      Order.find({ riskLevel: 'HIGH' }).sort({ createdAt: -1 }).limit(10).lean(),
      Order.aggregate([{ $group: { _id: null, total: { $sum: '$totalAmount' } } }]),
    ]);

  const totalRevenue = revenueAgg[0]?.total || 0;
  const recentLogs = await AuditLog.find().sort({ createdAt: -1 }).limit(20).lean();

  res.json({
    success: true,
    data: {
      metrics: {
        totalRevenue,
        platformCommission: Math.round(totalRevenue * 0.05),
        totalOrders,
        totalCustomers: totalUsers,
        totalSellers,
        totalProducts,
        pendingSellerApprovals: pendingSellers.length,
        suspiciousOrdersCount: suspiciousOrders.length,
      },
      pendingSellers,
      suspiciousOrders,
      recentAuditLogs: recentLogs,
    },
  });
});

export const approveSeller = asyncHandler(async (req, res) => {
  const { sellerId } = req.params;
  const { action } = req.body;

  if (!['approve', 'reject'].includes(action)) {
    throw ApiError.badRequest('action must be "approve" or "reject"', 'BAD_ACTION');
  }

  const seller = await Seller.findById(sellerId);
  if (!seller) throw ApiError.notFound('Seller not found', 'SELLER_NOT_FOUND');

  const user = await User.findById(seller.userId);
  if (!user) throw ApiError.notFound('Seller user not found', 'USER_NOT_FOUND');

  if (action === 'approve') {
    seller.status = 'approved';
    user.role = 'seller';
    user.sellerStatus = 'approved';
  } else {
    seller.status = 'rejected';
    user.sellerStatus = 'rejected';
  }

  await Promise.all([seller.save(), user.save()]);

  await recordAudit({
    actorId: req.user._id,
    actorName: req.user.name,
    action: action === 'approve' ? 'SELLER_APPROVED' : 'SELLER_REJECTED',
    details: `${user.email} — "${seller.storeName}"`,
  });

  res.json({
    success: true,
    message: `Seller ${action === 'approve' ? 'approved' : 'rejected'}.`,
    data: seller,
  });
});

export const getUsers = asyncHandler(async (req, res) => {
  const users = await User.find().select('-password').sort({ createdAt: -1 }).lean();
  res.json({ success: true, data: users });
});

export const updateUserRole = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const { role } = req.body;

  if (!['user', 'seller', 'admin'].includes(role)) {
    throw ApiError.badRequest('Invalid role', 'BAD_ROLE');
  }

  if (userId === req.user._id.toString() && role !== 'admin') {
    throw ApiError.badRequest('You cannot demote yourself', 'SELF_DEMOTE');
  }

  const user = await User.findById(userId);
  if (!user) throw ApiError.notFound('User not found', 'USER_NOT_FOUND');

  user.role = role;
  await user.save();

  await recordAudit({
    actorId: req.user._id,
    actorName: req.user.name,
    action: 'USER_ROLE_UPDATED',
    details: `${user.email} → ${role}`,
  });

  res.json({ success: true, message: `Role updated to ${role}.`, data: user.toSafeJSON() });
});

export const getAuditLogs = asyncHandler(async (req, res) => {
  const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(200).lean();
  res.json({ success: true, data: logs });
});