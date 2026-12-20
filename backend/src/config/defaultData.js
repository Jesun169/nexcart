import { Coupon } from '../models/Coupon.js';

export const seedDefaultData = async () => {
  await Coupon.updateOne(
    { code: 'NEX10' },
    {
      $setOnInsert: {
        code: 'NEX10',
        type: 'percentage',
        discountValue: 10,
        maxDiscount: 5000,
        minPurchase: 1000,
        usageLimit: 500,
        usedCount: 0,
        expiryDate: new Date('2027-12-31'),
        status: 'active',
      },
    },
    { upsert: true }
  );
};