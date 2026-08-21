import { z } from 'zod';
import { ALL_PERMISSIONS } from '@restaurant-pos/constants';

export const createRoleSchema = z.object({
  name: z.string().min(2, 'Role name must be at least 2 characters.').trim(),
  description: z.string().optional(),
  permissions: z.array(
    z.string().refine((val) => val === '*' || ALL_PERMISSIONS.includes(val as any), {
      message: 'Invalid permission string.',
    })
  ),
});

export const updateRoleSchema = createRoleSchema.partial();

export type CreateRoleInput = z.infer<typeof createRoleSchema>;
export type UpdateRoleInput = z.infer<typeof updateRoleSchema>;
