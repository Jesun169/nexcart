import { z } from 'zod';

export const registerSchema = z.object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
    email: z.string().trim().toLowerCase().email('Invalid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters').max(128),
    phone: z.string().trim().max(20).optional().default(''),
});

export const loginSchema = z.object({
    email: z.string().trim().toLowerCase().email('Invalid email address'),
    password: z.string().min(1, 'Password is required'),
});

export const sellerApplicationSchema = z.object({
    storeName: z.string().trim().min(2, 'Store name is required').max(120),
    description: z.string().trim().max(1000).optional().default(''),
});