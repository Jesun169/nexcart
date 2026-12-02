import { Router } from 'express';
import { getAuth } from '@clerk/express';
import * as products from '../controllers/productController.js';
import * as orders from '../controllers/orderController.js';
import * as sellers from '../controllers/sellerController.js';
import * as admin from '../controllers/adminController.js';
import * as reviews from '../controllers/reviewController.js';
import * as ai from '../controllers/aiController.js';

import { validate } from '../middleware/validate.js';
import * as v from '../validators/index.js';

const router = Router();

/* ── Clerk auth guard helpers ─────────────────────────── */

// Require any signed-in user. Attaches req.clerkUserId.
const requireAuth = (req, res, next) => {
  const { userId } = getAuth(req);
  if (!userId) {
    return res.status(401).json({ success: false, message: 'Unauthorized. Please sign in.' });
  }
  req.clerkUserId = userId;
  next();
};

// Require a signed-in user whose Clerk publicMetadata.role is one of `roles`.
const requireRole = (...roles) => (req, res, next) => {
  const { userId, sessionClaims } = getAuth(req);
  if (!userId) {
    return res.status(401).json({ success: false, message: 'Unauthorized. Please sign in.' });
  }
  const role = sessionClaims?.metadata?.role || sessionClaims?.publicMetadata?.role;
  if (!role || !roles.includes(role)) {
    return res.status(403).json({ success: false, message: 'Forbidden. Insufficient role.' });
  }
  req.clerkUserId = userId;
  req.userRole = role;
  next();
};

// Attach user if present, but don't block.
const optionalAuth = (req, res, next) => {
  const { userId, sessionClaims } = getAuth(req);
  if (userId) {
    req.clerkUserId = userId;
    req.userRole = sessionClaims?.metadata?.role || sessionClaims?.publicMetadata?.role;
  }
  next();
};

/* ── Profile (backed by Clerk) ────────────────────────── */

router.get('/auth/profile', requireAuth, (req, res) => {
  const { sessionClaims } = getAuth(req);
  res.json({
    success: true,
    data: {
      clerkId: req.clerkUserId,
      email: sessionClaims?.email || null,
      name: sessionClaims?.name || sessionClaims?.fullName || null,
      role: req.userRole || 'customer',
    },
  });
});

/* ── Products ─────────────────────────────────────────── */
router.get('/products', optionalAuth, validate(v.productQuerySchema, 'query'), products.getProducts);
router.get('/products/:id', products.getProductById);
router.post('/products', requireRole('seller', 'admin'), validate(v.createProductSchema), products.createProduct);
router.put('/products/:id', requireRole('seller', 'admin'), validate(v.updateProductSchema), products.updateProduct);
router.delete('/products/:id', requireRole('seller', 'admin'), products.deleteProduct);

/* ── Orders ───────────────────────────────────────────── */
router.post('/orders', requireAuth, validate(v.createOrderSchema), orders.createOrder);
router.get('/orders', requireAuth, orders.getUserOrders);
router.get('/orders/:id', requireAuth, orders.getOrderById);
router.put('/orders/:id/status', requireRole('seller', 'admin'), validate(v.updateOrderStatusSchema), orders.updateOrderStatus);

/* ── Seller ───────────────────────────────────────────── */
router.get('/sellers/dashboard', requireRole('seller', 'admin'), sellers.getSellerDashboard);
router.get('/sellers/inventory', requireRole('seller', 'admin'), sellers.getSellerInventory);

/* ── Admin ────────────────────────────────────────────── */
router.get('/admin/overview', requireRole('admin'), admin.getAdminOverview);
router.get('/admin/users', requireRole('admin'), admin.getUsers);
router.put('/admin/users/:userId/role', requireRole('admin'), admin.updateUserRole);
router.put('/admin/sellers/:sellerId/approve', requireRole('admin'), admin.approveSeller);
router.get('/admin/audit-logs', requireRole('admin'), admin.getAuditLogs);

/* ── Reviews ──────────────────────────────────────────── */
router.post('/reviews', requireAuth, validate(v.addReviewSchema), reviews.addReview);
router.get('/reviews/product/:productId', reviews.getProductReviews);

/* ── AI / NLP / Recommendations ───────────────────────── */
router.post('/ai/query', ai.handleAiQuery);
router.get('/recommendations', optionalAuth, ai.getUserRecommendations);

/* ── Notifications & Coupons ──────────────────────────── */
router.get('/notifications', requireAuth, async (req, res, next) => {
  try {
    const { Notification } = await import('../models/Notification.js');
    const notifications = await Notification.find({ userId: req.clerkUserId }).sort({ createdAt: -1 }).limit(50).lean();
    res.json({ success: true, data: notifications });
  } catch (err) {
    next(err);
  }
});

router.get('/coupons', async (req, res, next) => {
  try {
    const { Coupon } = await import('../models/Coupon.js');
    const coupons = await Coupon.find({ status: 'active', expiryDate: { $gte: new Date() } }).lean();
    res.json({ success: true, data: coupons });
  } catch (err) {
    next(err);
  }
});

export default router;