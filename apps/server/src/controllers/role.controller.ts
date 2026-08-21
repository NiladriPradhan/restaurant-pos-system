import type { Request, Response } from 'express';
import * as roleService from '../services/role.service.js';
import { sendSuccess, sendCreated } from '../utils/api-response.js';
import type { CreateRoleInput, UpdateRoleInput } from '@restaurant-pos/validation';

export async function createRole(req: Request<{}, {}, CreateRoleInput>, res: Response) {
  const result = await roleService.createRole(req.body);
  return sendCreated(res, result, 'Role created successfully.');
}

export async function getRoles(_req: Request, res: Response) {
  const result = await roleService.getRoles();
  return sendSuccess(res, result, 'Roles retrieved successfully.');
}

export async function getRoleById(req: Request<{ id: string }>, res: Response) {
  const result = await roleService.getRoleById(req.params.id);
  return sendSuccess(res, result, 'Role retrieved successfully.');
}

export async function updateRole(req: Request<{ id: string }, {}, UpdateRoleInput>, res: Response) {
  const result = await roleService.updateRole(req.params.id, req.body);
  return sendSuccess(res, result, 'Role updated successfully.');
}

export async function deleteRole(req: Request<{ id: string }>, res: Response) {
  await roleService.deleteRole(req.params.id);
  return sendSuccess(res, null, 'Role deleted successfully.');
}
