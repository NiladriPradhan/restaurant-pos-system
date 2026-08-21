import { z } from 'zod';

export const createCategorySchema = z.object({
  name: z.string().min(2, 'Category name must be at least 2 characters.').max(50, 'Category name cannot exceed 50 characters.').trim(),
  description: z.string().max(250, 'Description cannot exceed 250 characters.').trim().optional().default(''),
  image: z.string().trim().optional().default(''),
  displayOrder: z.coerce.number().int().min(0, 'Display order cannot be negative.').optional().default(0),
  sortOrder: z.coerce.number().int().min(0, 'Sort order cannot be negative.').optional(),
  isActive: z.boolean().optional().default(true),
  status: z.union([z.boolean(), z.enum(['ACTIVE', 'INACTIVE', 'active', 'inactive'])]).optional(),
});

export const updateCategorySchema = z.object({
  name: z.string().min(2, 'Category name must be at least 2 characters.').max(50, 'Category name cannot exceed 50 characters.').trim().optional(),
  description: z.string().max(250, 'Description cannot exceed 250 characters.').trim().optional(),
  image: z.string().trim().optional(),
  displayOrder: z.coerce.number().int().min(0, 'Display order cannot be negative.').optional(),
  sortOrder: z.coerce.number().int().min(0, 'Sort order cannot be negative.').optional(),
  isActive: z.boolean().optional(),
  status: z.union([z.boolean(), z.enum(['ACTIVE', 'INACTIVE', 'active', 'inactive'])]).optional(),
});

export const updateCategoryStatusSchema = z.object({
  isActive: z.boolean().optional(),
  status: z.union([z.boolean(), z.enum(['ACTIVE', 'INACTIVE', 'active', 'inactive'])]).optional(),
});

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
export type UpdateCategoryStatusInput = z.infer<typeof updateCategoryStatusSchema>;
