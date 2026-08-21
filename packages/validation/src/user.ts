import { z } from 'zod';

const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters.')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter.')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter.')
  .regex(/[0-9]/, 'Password must contain at least one number.')
  .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character.');

export const createUserSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters.').trim(),
  username: z.string().min(3, 'Username must be at least 3 characters.').trim().optional(),
  email: z.string().email('Invalid email address.').trim(),
  phone: z.string().min(10, 'Phone number must be at least 10 digits.').trim(),
  password: passwordSchema,
  role: z.string().min(1, 'Role is required.'),
  isActive: z.boolean().optional().default(true),
});

export const updateUserSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters.').trim().optional(),
  username: z.string().min(3, 'Username must be at least 3 characters.').trim().optional(),
  email: z.string().email('Invalid email address.').trim().optional(),
  phone: z.string().min(10, 'Phone number must be at least 10 digits.').trim().optional(),
  password: passwordSchema.optional(),
  role: z.string().min(1, 'Role is required.').optional(),
  isActive: z.boolean().optional(),
});

export const updateUserStatusSchema = z.object({
  isActive: z.boolean({ required_error: 'isActive status is required.' }),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type UpdateUserStatusInput = z.infer<typeof updateUserStatusSchema>;
