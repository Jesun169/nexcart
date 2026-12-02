import { User } from '../models/User.js';
import { Coupon } from '../models/Coupon.js';
import { env } from './env.js';

export const seedDefaultData = async () => {
  const adminEmail = 'admin@nexcart.com';

  const adminExists = await User.findOne({ email: adminEmail });
  if (!adminExists) {
    const password = env.NODE_ENV === 'production' ? crypto.randomUUID() : 'AdminPass123!';

    await User.create({
      name: 'Platform Admin',
      email: adminEmail,
      password,
      role: 'admin',
      avatar: '',
    });

    console.log(`✓ Seed: admin account created (${adminEmail})`);
    if (env.NODE_ENV !== 'production') {
      console.log(`  Dev password: ${password}  ← change after first login`);
    }
  }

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