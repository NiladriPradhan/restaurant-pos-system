import { z } from 'zod';

export const cartItemInputSchema = z.object({
  menuItem: z.string().min(1, 'Menu item ID is required.'),
  quantity: z.number().int().min(1, 'Quantity must be at least 1.'),
  variant: z.string().optional(),
  modifiers: z.array(z.string()).optional(),
  specialInstructions: z.string().optional(),
});

export const discountInputSchema = z.object({
  type: z.enum(['percentage', 'fixed']),
  value: z.number().min(0, 'Discount value cannot be negative.'),
});

export const calculateCartSchema = z.object({
  items: z.array(cartItemInputSchema).min(1, 'Cart must contain at least one item.'),
  discount: discountInputSchema.optional(),
});

export const createOrderSchema = z.object({
  customer: z.string().nullable().optional(),
  items: z.array(cartItemInputSchema).min(1, 'Order must contain at least one item.'),
  discount: discountInputSchema.optional(),
  paymentMethod: z.enum(['cash', 'upi', 'card', 'split', 'pending']).optional().default('cash'),
  orderStatus: z.enum(['OPEN', 'COMPLETED', 'CANCELLED', 'VOIDED', 'open', 'completed', 'cancelled', 'voided', 'pending']).optional().default('OPEN'),
  notes: z.string().optional().default(''),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum(['OPEN', 'COMPLETED', 'CANCELLED', 'VOIDED', 'open', 'completed', 'cancelled', 'voided', 'pending', 'preparing', 'ready', 'served']),
});

export const updateKitchenStatusSchema = z.object({
  status: z.enum(['NEW', 'ACCEPTED', 'PREPARING', 'READY', 'new', 'accepted', 'preparing', 'ready']),
});

export const updateFulfillmentStatusSchema = z.object({
  status: z.enum(['PENDING', 'SERVED', 'COMPLETED', 'pending', 'served', 'completed']),
});

export type CartItemInput = z.infer<typeof cartItemInputSchema>;
export type DiscountInput = z.infer<typeof discountInputSchema>;
export type CalculateCartInput = z.infer<typeof calculateCartSchema>;
export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;
export type UpdateKitchenStatusInput = z.infer<typeof updateKitchenStatusSchema>;
export type UpdateFulfillmentStatusInput = z.infer<typeof updateFulfillmentStatusSchema>;

