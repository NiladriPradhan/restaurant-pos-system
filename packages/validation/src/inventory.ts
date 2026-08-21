import { z } from 'zod';

// ─── Inventory Item ───────────────────────────────────────────────────────────

export const createInventoryItemSchema = z.object({
  name: z.string().min(1, 'Item name is required.').max(200).trim(),
  sku: z.string().min(1, 'SKU is required.').max(100).trim().toUpperCase(),
  category: z.string().min(1, 'Category is required.').max(100).trim(),
  unit: z.string().min(1, 'Unit is required.').max(50).trim(),
  currentStock: z.number().min(0, 'Stock cannot be negative.').default(0),
  minimumStock: z.number().min(0, 'Minimum stock cannot be negative.').default(0),
  maximumStock: z.number().min(0, 'Maximum stock cannot be negative.').default(0),
  costPrice: z.number().min(0, 'Cost price cannot be negative.').default(0),
  supplier: z.string().optional().nullable(),
  description: z.string().max(500).trim().optional().default(''),
  isActive: z.boolean().optional().default(true),
});

export const updateInventoryItemSchema = z.object({
  name: z.string().min(1).max(200).trim().optional(),
  sku: z.string().min(1).max(100).trim().toUpperCase().optional(),
  category: z.string().min(1).max(100).trim().optional(),
  unit: z.string().min(1).max(50).trim().optional(),
  minimumStock: z.number().min(0).optional(),
  maximumStock: z.number().min(0).optional(),
  costPrice: z.number().min(0).optional(),
  supplier: z.string().optional().nullable(),
  description: z.string().max(500).trim().optional(),
  isActive: z.boolean().optional(),
});

export const updateInventoryStatusSchema = z.object({
  isActive: z.boolean(),
});

export type CreateInventoryItemInput = z.infer<typeof createInventoryItemSchema>;
export type UpdateInventoryItemInput = z.infer<typeof updateInventoryItemSchema>;
export type UpdateInventoryStatusInput = z.infer<typeof updateInventoryStatusSchema>;

// ─── Supplier ─────────────────────────────────────────────────────────────────

export const createSupplierSchema = z.object({
  name: z.string().min(1, 'Supplier name is required.').max(200).trim(),
  phone: z.string().max(20).trim().optional().default(''),
  email: z.string().email('Invalid email address.').toLowerCase().trim().optional().or(z.literal('')).default(''),
  address: z.string().max(500).trim().optional().default(''),
  gstNumber: z.string().max(30).trim().toUpperCase().optional().default(''),
  contactPerson: z.string().max(200).trim().optional().default(''),
  isActive: z.boolean().optional().default(true),
});

export const updateSupplierSchema = z.object({
  name: z.string().min(1).max(200).trim().optional(),
  phone: z.string().max(20).trim().optional(),
  email: z.string().email().toLowerCase().trim().optional().or(z.literal('')),
  address: z.string().max(500).trim().optional(),
  gstNumber: z.string().max(30).trim().toUpperCase().optional(),
  contactPerson: z.string().max(200).trim().optional(),
  isActive: z.boolean().optional(),
});

export type CreateSupplierInput = z.infer<typeof createSupplierSchema>;
export type UpdateSupplierInput = z.infer<typeof updateSupplierSchema>;

// ─── Purchase ─────────────────────────────────────────────────────────────────

const purchaseItemInputSchema = z.object({
  inventoryItem: z.string().min(1, 'Inventory item is required.'),
  quantity: z.number().positive('Quantity must be positive.'),
  unit: z.string().min(1, 'Unit is required.').trim(),
  unitCost: z.number().min(0, 'Unit cost cannot be negative.'),
  tax: z.number().min(0).optional().default(0),
  discount: z.number().min(0).optional().default(0),
});

export const createPurchaseSchema = z.object({
  supplier: z.string().optional().nullable(),
  supplierId: z.string().optional().nullable(),
  purchaseDate: z.string().optional(),
  date: z.string().optional(),
  items: z
    .array(purchaseItemInputSchema)
    .optional()
    .default([]),
  status: z.enum(['draft', 'completed']).optional().default('draft'),
  notes: z.string().max(1000).trim().optional().default(''),
});

export const updatePurchaseStatusSchema = z.object({
  status: z.enum(['draft', 'completed', 'cancelled']),
  notes: z.string().max(1000).trim().optional(),
});

export type PurchaseItemInput = z.infer<typeof purchaseItemInputSchema>;
export type CreatePurchaseInput = z.infer<typeof createPurchaseSchema>;
export type UpdatePurchaseStatusInput = z.infer<typeof updatePurchaseStatusSchema>;

// ─── Stock Adjustment ─────────────────────────────────────────────────────────

export const stockAdjustmentSchema = z.object({
  inventoryItem: z.string().min(1, 'Inventory item is required.'),
  adjustmentType: z.enum(['increase', 'decrease', 'wastage', 'damaged', 'expired', 'correction'], {
    errorMap: () => ({ message: 'Invalid adjustment type.' }),
  }),
  quantity: z.number().positive('Quantity must be positive.'),
  reason: z.string().min(1, 'Reason is required.').max(500).trim(),
  notes: z.string().max(1000).trim().optional().default(''),
});

export type StockAdjustmentInput = z.infer<typeof stockAdjustmentSchema>;

// ─── Recipe ───────────────────────────────────────────────────────────────────

const recipeIngredientInputSchema = z.object({
  inventoryItem: z.string().min(1, 'Inventory item is required.'),
  quantity: z.number().positive('Ingredient quantity must be positive.'),
  unit: z.string().min(1, 'Unit is required.').trim(),
});

export const createRecipeSchema = z.object({
  menuItem: z.string().min(1, 'Menu item is required.'),
  ingredients: z
    .array(recipeIngredientInputSchema)
    .min(1, 'At least one ingredient is required.')
    .refine(
      (ings) => {
        const ids = ings.map((i) => i.inventoryItem);
        return new Set(ids).size === ids.length;
      },
      { message: 'Duplicate ingredients are not allowed.' }
    ),
  notes: z.string().max(1000).trim().optional().default(''),
  isActive: z.boolean().optional().default(true),
});

export const updateRecipeSchema = z.object({
  ingredients: z
    .array(recipeIngredientInputSchema)
    .min(1, 'At least one ingredient is required.')
    .refine(
      (ings) => {
        const ids = ings.map((i) => i.inventoryItem);
        return new Set(ids).size === ids.length;
      },
      { message: 'Duplicate ingredients are not allowed.' }
    )
    .optional(),
  notes: z.string().max(1000).trim().optional(),
  isActive: z.boolean().optional(),
});

export type RecipeIngredientInput = z.infer<typeof recipeIngredientInputSchema>;
export type CreateRecipeInput = z.infer<typeof createRecipeSchema>;
export type UpdateRecipeInput = z.infer<typeof updateRecipeSchema>;
