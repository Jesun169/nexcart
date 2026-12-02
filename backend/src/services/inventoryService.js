import { Product } from '../models/Product.js';

export const calculateInventoryAnalytics = async (sellerId) => {
  const products = await Product.find({ sellerId }).lean();

  const items = products.map((p) => {
    const available = Math.max(0, (p.stock || 0) - (p.reservedStock || 0));
    const velocity = p.avgDailySales || 1;
    const daysRemaining = velocity > 0 ? Math.round(available / velocity) : available;

    let status = 'OK';
    if (available === 0) status = 'OUT_OF_STOCK';
    else if (available < (p.minStockThreshold || 5)) status = 'LOW_STOCK';
    else if (daysRemaining <= 3) status = 'CRITICAL';
    else if (daysRemaining <= 7) status = 'WATCH';

    return {
      productId: p._id,
      productName: p.name,
      availableStock: available,
      reservedStock: p.reservedStock || 0,
      avgDailySales: velocity,
      daysRemaining,
      stockStatus: status,
    };
  });

  const summary = {
    totalProducts: items.length,
    lowStock: items.filter((i) => i.stockStatus === 'LOW_STOCK').length,
    outOfStock: items.filter((i) => i.stockStatus === 'OUT_OF_STOCK').length,
    critical: items.filter((i) => i.stockStatus === 'CRITICAL').length,
  };

  return { items, summary };
};