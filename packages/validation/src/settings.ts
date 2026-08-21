import { z } from 'zod';

export const restaurantInfoSchema = z.object({
  name: z.string().min(1, 'Restaurant name is required').max(100),
  logo: z.string().optional().default(''),
  address: z.string().max(200).optional().default(''),
  city: z.string().max(50).optional().default(''),
  state: z.string().max(50).optional().default(''),
  country: z.string().max(50).optional().default(''),
  pinCode: z.string().max(20).optional().default(''),
  phone: z.string().max(25).optional().default(''),
  email: z.string().email('Invalid email address').or(z.literal('')).optional().default(''),
  website: z.string().max(100).optional().default(''),
  gstNumber: z.string().max(30).optional().default(''),
});

export const receiptSettingsSchema = z.object({
  paperSize: z.enum(['58mm', '80mm', 'A4']).default('80mm'),
  showLogo: z.boolean().default(true),
  showRestaurantName: z.boolean().default(true),
  showAddress: z.boolean().default(true),
  showPhone: z.boolean().default(true),
  showGstNumber: z.boolean().default(true),
  headerMessage: z.string().max(300).optional().default(''),
  footerMessage: z.string().max(500).optional().default('Thank you for visiting!'),
});

export const taxSettingsSchema = z.object({
  enabled: z.boolean().default(true),
  name: z.string().max(30).default('GST'),
  rate: z.number().min(0, 'Tax rate must be non-negative').max(100, 'Tax rate cannot exceed 100%').default(5),
  type: z.enum(['exclusive', 'inclusive']).default('exclusive'),
});

export const regionalSettingsSchema = z.object({
  currency: z.string().min(1, 'Currency code is required').default('INR'),
  currencySymbol: z.string().min(1, 'Currency symbol is required').default('₹'),
  timezone: z.string().default('Asia/Kolkata'),
  dateFormat: z.string().default('DD/MM/YYYY'),
  timeFormat: z.string().default('12 Hour'),
});

export const orderSettingsSchema = z.object({
  orderPrefix: z.string().max(10).default('ORD'),
  invoicePrefix: z.string().max(10).default('INV'),
  startingNumber: z.number().min(1).default(1001),
  allowCancellation: z.boolean().default(true),
  allowEditing: z.boolean().default(true),
  requireCustomer: z.boolean().default(false),
  allowNegativeInventory: z.boolean().default(false),
});

export const paymentSettingsSchema = z.object({
  enabledMethods: z.array(z.string()).min(1, 'At least one payment method must be enabled').default(['cash', 'upi', 'card', 'debit']),
});

export const inventorySettingsSchema = z.object({
  lowStockAlerts: z.boolean().default(true),
  defaultMinStock: z.number().min(0).default(10),
  allowNegativeStock: z.boolean().default(false),
  autoStockDeduction: z.boolean().default(true),
});

export const updateSettingsSchema = z.object({
  restaurant: restaurantInfoSchema.optional(),
  receipt: receiptSettingsSchema.optional(),
  tax: taxSettingsSchema.optional(),
  regional: regionalSettingsSchema.optional(),
  order: orderSettingsSchema.optional(),
  payment: paymentSettingsSchema.optional(),
  inventory: inventorySettingsSchema.optional(),
  // Top-level legacy fields compatibility
  restaurantName: z.string().optional(),
  logo: z.string().optional(),
  address: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().optional(),
  gstNumber: z.string().optional(),
  currency: z.string().optional(),
  taxPercentage: z.number().optional(),
  receiptFooter: z.string().optional(),
  timezone: z.string().optional(),
});

export type UpdateSettingsInput = z.infer<typeof updateSettingsSchema>;
