import { Role } from '../models/index.js';
import { AppError } from '../errors/app-error.js';
import type { CreateRoleInput, UpdateRoleInput } from '@restaurant-pos/validation';

export async function createRole(input: CreateRoleInput) {
  const existing = await Role.findOne({ name: input.name.toLowerCase() });
  if (existing) {
    throw AppError.conflict('Role with this name already exists.');
  }

  const role = await Role.create({
    name: input.name.toLowerCase(),
    description: input.description,
    permissions: input.permissions,
  });

  return role;
}

export async function getRoles() {
  return Role.find().sort({ name: 1 });
}

export async function getRoleById(id: string) {
  const role = await Role.findById(id);
  if (!role) {
    throw AppError.notFound('Role not found.');
  }
  return role;
}

export async function updateRole(id: string, input: UpdateRoleInput) {
  const role = await Role.findById(id);
  if (!role) {
    throw AppError.notFound('Role not found.');
  }

  // Prevent renaming to an existing role if changing name
  if (input.name && input.name.toLowerCase() !== role.name) {
    const existing = await Role.findOne({ name: input.name.toLowerCase() });
    if (existing) {
      throw AppError.conflict('Role with this name already exists.');
    }
    role.name = input.name.toLowerCase();
  }

  if (input.description !== undefined) {
    role.description = input.description;
  }

  if (input.permissions) {
    role.permissions = input.permissions;
  }

  await role.save();
  return role;
}

export async function deleteRole(id: string) {
  const role = await Role.findById(id);
  if (!role) {
    throw AppError.notFound('Role not found.');
  }

  // Prevent deleting critical default roles
  if (['admin', 'manager', 'cashier', 'kitchen', 'waiter'].includes(role.name)) {
    throw AppError.forbidden('Cannot delete default system roles.');
  }

  await role.deleteOne();
  return null;
}
