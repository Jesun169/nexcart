import { z } from 'zod';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const createOrderSchema = z.object({
    items: z
        .array(
            z.object({
                productId: z.string().regex(objectIdRegex, 'Invalid product ID'),
                variantName: z.string().trim().max(60).optional().default('Standard'),
                quantity: z.coerce.number().int().min(1).max(50),
            })
        )
        .min(1, 'At least one item is required')
        .max(50),

    shippingAddress: z.object({
        street: z.string().trim().min(3).max(200),
        city: z.string().trim().min(2).max(80),
        postalCode: z.string().trim().min(2).max(20),
    }),

    paymentMethod: z.enum(['bKash', 'SSLCommerz', 'COD']),
    couponCode: z.string().trim().max(40).optional().nullable(),
});

export const updateOrderStatusSchema = z.object({
    status: z.enum([
        'Pending',
        'Confirmed',
        'Processing',
        'Shipped',
        'Out for Delivery',
        'Delivered',
        'Cancelled',
        'Returned',
    ]),
    note: z.string().trim().max(300).optional().default(''),
});