import { Order } from '../models/Order.js';

const DISPOSABLE_DOMAINS = new Set([
  'tempmail.org', 'dispostable.com', 'mailinator.com', 'trashmail.com', 'guerrillamail.com',
]);

export const calculateOrderRiskScore = async ({ customerEmail, totalAmount, paymentMethod, items, userId }) => {
  let score = 10;
  const signals = [];

  if (totalAmount > 500000) {
    score += 35;
    signals.push(`Very high order value (৳${totalAmount.toLocaleString()})`);
  } else if (totalAmount > 200000) {
    score += 15;
    signals.push(`Above-average order value (৳${totalAmount.toLocaleString()})`);
  }

  const bulk = items.find((i) => i.quantity >= 3 && i.price > 100000);
  if (bulk) {
    score += 25;
    signals.push(`Bulk order of high-value item (${bulk.quantity}× ${bulk.name})`);
  }

  const domain = (customerEmail || '').split('@')[1]?.toLowerCase();
  if (domain && DISPOSABLE_DOMAINS.has(domain)) {
    score += 30;
    signals.push('Disposable email domain');
  }

  if (paymentMethod === 'COD') {
    score += 10;
    signals.push('Cash on delivery');
  }

  if (userId) {
    const failed = await Order.countDocuments({
      userId,
      paymentStatus: { $in: ['failed', 'refunded'] },
    });
    if (failed >= 2) {
      score += 25;
      signals.push(`${failed} previous failed/refunded orders`);
    }
  }

  score = Math.max(0, Math.min(100, score));
  const riskLevel = score >= 75 ? 'HIGH' : score >= 45 ? 'MEDIUM' : 'LOW';

  return { riskScore: score, riskLevel, riskSignals: signals };
};