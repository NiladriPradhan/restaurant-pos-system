import { z } from 'zod';

export const createCustomerSchema = z.object({
  name: z
    .string({ required_error: 'Customer name is required.' })
    .min(2, 'Name must be at least 2 characters.')
    .max(50, 'Name cannot exceed 50 characters.')
    .trim(),
  phone: z
    .string()
    .trim()
    .optional()
    .or(z.literal('')),
  email: z
    .string()
    .trim()
    .email('Invalid email address format.')
    .optional()
    .or(z.literal('')),
  gender: z
    .enum(['Male', 'Female', 'Other', 'male', 'female', 'other', ''])
    .optional()
    .default(''),
  dateOfBirth: z.string().optional().or(z.literal('')),
  address: z.string().max(250, 'Address cannot exceed 250 characters.').trim().optional().default(''),
  customerType: z
    .enum(['Walk-in', 'Registered', 'walk-in', 'registered', 'regular', 'vip'])
    .optional()
    .default('Registered'),
  status: z
    .enum(['Active', 'Inactive', 'Blocked', 'active', 'inactive', 'blocked'])
    .optional()
    .default('Active'),
  loyaltyPoints: z.coerce.number().min(0, 'Loyalty points cannot be negative.').optional().default(0),
  notes: z.string().max(500, 'Notes cannot exceed 500 characters.').trim().optional().default(''),
});

export const updateCustomerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters.').max(50, 'Name cannot exceed 50 characters.').trim().optional(),
  phone: z.string().trim().optional().or(z.literal('')),
  email: z.string().trim().email('Invalid email address format.').optional().or(z.literal('')),
  gender: z.enum(['Male', 'Female', 'Other', 'male', 'female', 'other', '']).optional(),
  dateOfBirth: z.string().optional().or(z.literal('')),
  address: z.string().max(250, 'Address cannot exceed 250 characters.').trim().optional(),
  customerType: z.enum(['Walk-in', 'Registered', 'walk-in', 'registered', 'regular', 'vip']).optional(),
  status: z.enum(['Active', 'Inactive', 'Blocked', 'active', 'inactive', 'blocked']).optional(),
  loyaltyPoints: z.coerce.number().min(0, 'Loyalty points cannot be negative.').optional(),
  notes: z.string().max(500, 'Notes cannot exceed 500 characters.').trim().optional(),
});

export type CreateCustomerInput = z.infer<typeof createCustomerSchema>;
export type UpdateCustomerInput = z.infer<typeof updateCustomerSchema>;
