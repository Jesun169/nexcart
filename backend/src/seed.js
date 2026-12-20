import mongoose from 'mongoose';
import { env } from './config/env.js';
import { User } from './models/User.js';
import { Seller } from './models/Seller.js';
import { Product } from './models/Product.js';
import { PriceHistory } from './models/PriceHistory.js';
import { Coupon } from './models/Coupon.js';

// ⚠️ Placeholder Clerk IDs for seed data.
// Replace with real IDs from Clerk Dashboard (Users → click user → copy user_...)
// when you want these accounts to be able to sign in.
const SEED_CLERK_IDS = {
    admin: 'seed_admin_001',
    seller1: 'seed_seller_001',
    seller2: 'seed_seller_002',
    customer: 'seed_customer_001',
};

const seed = async () => {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(env.MONGO_URI);
    console.log('✓ Connected');

    // Clear existing catalog data
    await Promise.all([
        Seller.deleteMany({}),
        Product.deleteMany({}),
        PriceHistory.deleteMany({}),
    ]);
    console.log('✓ Cleared sellers, products, price history');

    // --- Users ---
    // Clerk owns auth; no password field exists on the User schema anymore.
    const upsertUser = async (data) => {
        const existing = await User.findOne({ email: data.email });
        if (existing) {
            await User.updateOne({ email: data.email }, { $set: data });
            return User.findOne({ email: data.email });
        }
        return User.create(data);
    };

    const admin = await upsertUser({
        clerkId: SEED_CLERK_IDS.admin,
        name: 'Platform Admin',
        email: 'admin@nexcart.com',
        role: 'admin',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200',
    });

    const sellerUser1 = await upsertUser({
        clerkId: SEED_CLERK_IDS.seller1,
        name: 'Rakib Hasan',
        email: 'seller1@nexcart.com',
        role: 'seller',
        sellerStatus: 'approved',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200',
    });

    const sellerUser2 = await upsertUser({
        clerkId: SEED_CLERK_IDS.seller2,
        name: 'Nusrat Jahan',
        email: 'seller2@nexcart.com',
        role: 'seller',
        sellerStatus: 'approved',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200',
    });

    const customer = await upsertUser({
        clerkId: SEED_CLERK_IDS.customer,
        name: 'Sarah Rahman',
        email: 'customer@nexcart.com',
        role: 'user',
        avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200',
    });

    console.log('✓ Users ready (Clerk-managed; no passwords seeded)');

    // --- Sellers ---
    const seller1 = await Seller.create({
        userId: sellerUser1._id,
        storeName: 'TechNova Electronics',
        description: 'Premium laptops, phones, and audio gear. Authorized distributor for top global brands.',
        status: 'approved',
        commissionRate: 0.05,
        rating: 4.8,
    });

    const seller2 = await Seller.create({
        userId: sellerUser2._id,
        storeName: 'Dhaka Threads Co.',
        description: 'Handloom and contemporary Bangladeshi fashion. Made by artisans, priced for everyone.',
        status: 'approved',
        commissionRate: 0.05,
        rating: 4.7,
    });

    // Link sellers back to users
    await User.updateOne({ _id: sellerUser1._id }, { sellerId: seller1._id });
    await User.updateOne({ _id: sellerUser2._id }, { sellerId: seller2._id });

    console.log('✓ Sellers created');

    // --- Products ---
    const products = [
        {
            name: 'Aurora Book Pro 14" — M3 Pro',
            description: '14-inch Liquid Retina XDR display, M3 Pro chip, 18GB unified memory, 512GB SSD. Built for creators and engineers.',
            category: 'Electronics & Gadgets',
            brand: 'Aurora',
            sellerId: seller1._id,
            sellerName: seller1.storeName,
            price: 189000,
            originalPrice: 215000,
            discount: 12,
            stock: 8,
            minStockThreshold: 3,
            images: [
                'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800',
                'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=800',
            ],
            specifications: {
                Display: '14.2" Liquid Retina XDR',
                Chip: 'M3 Pro, 11-core CPU',
                Memory: '18GB Unified',
                Storage: '512GB SSD',
                Battery: 'Up to 18 hours',
            },
            tags: ['laptop', 'macbook', 'apple', 'm3', 'creator'],
            rating: 4.9,
            reviewCount: 128,
            status: 'approved',
        },
        {
            name: 'Helio Studio ANC Headphones',
            description: 'Active noise cancelling over-ear headphones with 40-hour battery, spatial audio, and titanium drivers.',
            category: 'Electronics & Gadgets',
            brand: 'Helio',
            sellerId: seller1._id,
            sellerName: seller1.storeName,
            price: 24500,
            originalPrice: 32000,
            discount: 23,
            stock: 34,
            minStockThreshold: 5,
            images: [
                'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800',
                'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=800',
            ],
            specifications: {
                Driver: '40mm Titanium',
                'Noise Cancelling': 'Adaptive ANC',
                Battery: '40 hours',
                Weight: '255g',
                Connectivity: 'Bluetooth 5.3',
            },
            tags: ['headphones', 'audio', 'anc', 'wireless'],
            rating: 4.7,
            reviewCount: 89,
            status: 'approved',
        },
        {
            name: 'Titan X5 Flagship Smartphone',
            description: '6.8" LTPO AMOLED 120Hz, Snapdragon 8 Gen 3, 200MP camera system, 5000mAh battery with 120W fast charge.',
            category: 'Electronics & Gadgets',
            brand: 'Titan',
            sellerId: seller1._id,
            sellerName: seller1.storeName,
            price: 128000,
            originalPrice: 145000,
            discount: 12,
            stock: 15,
            minStockThreshold: 4,
            images: [
                'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800',
                'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=800',
            ],
            specifications: {
                Display: '6.8" LTPO AMOLED 120Hz',
                Processor: 'Snapdragon 8 Gen 3',
                Camera: '200MP + 50MP + 12MP',
                Battery: '5000mAh, 120W',
                Storage: '256GB',
            },
            tags: ['phone', 'smartphone', 'flagship', 'camera'],
            rating: 4.8,
            reviewCount: 214,
            status: 'approved',
        },
        {
            name: 'Handloom Cotton Panjabi — Deep Indigo',
            description: 'Handwoven cotton panjabi in deep indigo. Natural dyes, breathable weave, tailored for festive and everyday wear.',
            category: 'Fashion & Apparel',
            brand: 'Dhaka Threads',
            sellerId: seller2._id,
            sellerName: seller2.storeName,
            price: 2850,
            originalPrice: 3650,
            discount: 22,
            stock: 42,
            minStockThreshold: 10,
            images: [
                'https://images.unsplash.com/photo-1622470953794-aa9c70b0fb9d?w=800',
                'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=800',
            ],
            specifications: {
                Fabric: '100% Handloom Cotton',
                Fit: 'Regular',
                Care: 'Hand wash cold',
                Origin: 'Handmade in Bangladesh',
            },
            tags: ['panjabi', 'kurta', 'handloom', 'festive', 'cotton'],
            rating: 4.8,
            reviewCount: 64,
            status: 'approved',
        },
        {
            name: 'Jamdani Silk Saree — Midnight Series',
            description: 'Traditional Jamdani saree in midnight blue with gold zari work. Six yards of heritage craftsmanship.',
            category: 'Fashion & Apparel',
            brand: 'Dhaka Threads',
            sellerId: seller2._id,
            sellerName: seller2.storeName,
            price: 12800,
            originalPrice: 16500,
            discount: 22,
            stock: 12,
            minStockThreshold: 3,
            images: [
                'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800',
                'https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=800',
            ],
            specifications: {
                Fabric: 'Silk Blend',
                Length: '6.3 meters',
                Work: 'Handwoven Jamdani',
                Blouse: 'Included, unstitched',
                Origin: 'Handmade in Bangladesh',
            },
            tags: ['saree', 'jamdani', 'silk', 'wedding', 'festive'],
            rating: 5.0,
            reviewCount: 37,
            status: 'approved',
        },
        {
            name: 'Formal Leather Oxford — Walnut',
            description: 'Full-grain leather Oxford shoes with Goodyear welt construction. Handcrafted, resolable, and built to age well.',
            category: 'Fashion & Apparel',
            brand: 'Dhaka Threads',
            sellerId: seller2._id,
            sellerName: seller2.storeName,
            price: 5990,
            originalPrice: 7500,
            discount: 20,
            stock: 18,
            minStockThreshold: 5,
            images: [
                'https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?w=800',
                'https://images.unsplash.com/photo-1533867617858-e7b97e060509?w=800',
            ],
            specifications: {
                Upper: 'Full-grain leather',
                Sole: 'Leather, Goodyear welted',
                Lining: 'Calfskin',
                Fit: 'True to size',
                Color: 'Walnut brown',
            },
            tags: ['shoes', 'formal', 'leather', 'oxford', 'men'],
            rating: 4.6,
            reviewCount: 52,
            status: 'approved',
        },
    ];

    for (const p of products) {
        const product = await Product.create(p);
        await PriceHistory.create({
            productId: product._id,
            history: [
                { date: new Date(Date.now() - 90 * 24 * 3600 * 1000), price: p.originalPrice },
                { date: new Date(Date.now() - 30 * 24 * 3600 * 1000), price: p.originalPrice - 1000 },
                { date: new Date(), price: p.price },
            ],
        });
    }

    console.log(`✓ ${products.length} products created with price history`);

    // --- Coupon ---
    await Coupon.updateOne(
        { code: 'NEX10' },
        {
            $set: {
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

    console.log('✓ Coupon NEX10 seeded');

    console.log('\n=== SEED COMPLETE ===');
    console.log('NOTE: Seeded users have placeholder clerkIds and cannot sign in via Clerk.');
    console.log('To enable login, create matching users in Clerk Dashboard and replace');
    console.log('SEED_CLERK_IDS at the top of seed.js with their real user_... IDs.');

    await mongoose.connection.close();
    process.exit(0);
};

seed().catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
});