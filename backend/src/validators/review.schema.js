import { z } from 'zod';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const addReviewSchema = z.object({
    productId: z.string().regex(objectIdRegex, 'Invalid product ID'),
    rating: z.coerce.number().int().min(1).max(5),
    comment: z.string().trim().min(3, 'Review is too short').max(2000),
});