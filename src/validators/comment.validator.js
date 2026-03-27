import { z } from 'zod';

export const createCommentSchema = z.object({
  message: z.string()
    .trim()
    .min(1, 'Message cannot be empty')
    .max(1000, 'Message cannot exceed 1000 characters')
    .refine(val => !/^[^a-zA-Z0-9]+$/.test(val), 'Message cannot contain only symbols'),
  isInternal: z.boolean().optional().default(false),
});

export const commentParamSchema = z.object({
  commentId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid comment ID'),
});