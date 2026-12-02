import { z } from 'zod';

export const createProductSchema = z.object({
  name: z.string().trim().min(2).max(200),
  description: z.string().trim().max(5000).optional().default(''),
  category: z.string().trim().min(2).max(80),
  subcategory: z.string().trim().max(80).optional().default('General'),
  brand: z.string().trim().max(80).optional().default('Generic'),

  price: z.coerce.number().positive('Price must be positive'),
  originalPrice: z.coerce.number().positive().optional(),
  stock: z.coerce.number().int().min(0),

  images: z.array(z.string().url()).max(10).optional().default([]),
  tags: z.array(z.string().trim().max(40)).max(20).optional().default([]),
  specifications: z.record(z.string()).optional().default({}),

  variants: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(60),
        price: z.coerce.number().positive(),
        stock: z.coerce.number().int().min(0),
      })
    )
    .max(20)
    .optional()
    .default([]),
});

/**
 * Update accepts a subset of create fields. Refine so that at least one
 * field is present — otherwise the request is a no-op and should be rejected.
 */
export const updateProductSchema = createProductSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

export const productQuerySchema = z.object({
  category: z.string().trim().optional(),
  brand: z.string().trim().optional(),
  minPrice: z.coerce.number().nonnegative().optional(),
  maxPrice: z.coerce.number().nonnegative().optional(),
  rating: z.coerce.number().min(0).max(5).optional(),
  search: z.string().trim().max(200).optional(),
  sellerId: z.string().trim().optional(),
  sort: z.enum(['newest', 'price-low', 'price-high', 'rating']).optional().default('newest'),
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(20),
});