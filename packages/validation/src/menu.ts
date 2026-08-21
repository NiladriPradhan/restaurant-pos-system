import { z } from 'zod';

export const menuItemTypeEnum = z.enum(['Veg', 'Non-Veg', 'Beverage']);
export type MenuItemType = z.infer<typeof menuItemTypeEnum>;

export const createMenuItemSchema = z.object({
  name: z.string().min(2, 'Menu item name must be at least 2 characters.').max(80, 'Menu item name cannot exceed 80 characters.').trim(),
  category: z.string().min(1, 'Category is required.'),
  sku: z.string().trim().optional(),
  price: z.coerce.number().gt(0, 'Price must be greater than zero.'),
  costPrice: z.coerce.number().min(0, 'Cost price cannot be negative.').optional().default(0),
  taxPercentage: z.coerce.number().min(0, 'Tax percentage cannot be negative.').max(100, 'Tax percentage cannot exceed 100.').optional().default(0),
  discount: z.coerce.number().min(0, 'Discount cannot be negative.').max(100, 'Discount cannot exceed 100%.').optional().default(0),
  preparationTime: z.coerce.number().min(0, 'Preparation time cannot be negative.').optional().default(0),
  itemType: menuItemTypeEnum.optional().default('Veg'),
  image: z.string().trim().optional().default(''),
  description: z.string().max(500, 'Description cannot exceed 500 characters.').trim().optional().default(''),
  available: z.boolean().optional().default(true),
  featured: z.boolean().optional().default(false),
});

export const updateMenuItemSchema = z.object({
  name: z.string().min(2, 'Menu item name must be at least 2 characters.').max(80, 'Menu item name cannot exceed 80 characters.').trim().optional(),
  category: z.string().min(1, 'Category is required.').optional(),
  sku: z.string().trim().optional(),
  price: z.coerce.number().gt(0, 'Price must be greater than zero.').optional(),
  costPrice: z.coerce.number().min(0, 'Cost price cannot be negative.').optional(),
  taxPercentage: z.coerce.number().min(0, 'Tax percentage cannot be negative.').max(100, 'Tax percentage cannot exceed 100.').optional(),
  discount: z.coerce.number().min(0, 'Discount cannot be negative.').max(100, 'Discount cannot exceed 100%.').optional(),
  preparationTime: z.coerce.number().min(0, 'Preparation time cannot be negative.').optional(),
  itemType: menuItemTypeEnum.optional(),
  image: z.string().trim().optional(),
  description: z.string().max(500, 'Description cannot exceed 500 characters.').trim().optional(),
  available: z.boolean().optional(),
  featured: z.boolean().optional(),
});

export const updateMenuAvailabilitySchema = z.object({
  available: z.boolean({ required_error: 'available status is required.' }),
});

export type CreateMenuItemInput = z.infer<typeof createMenuItemSchema>;
export type UpdateMenuItemInput = z.infer<typeof updateMenuItemSchema>;
export type UpdateMenuAvailabilityInput = z.infer<typeof updateMenuAvailabilitySchema>;
