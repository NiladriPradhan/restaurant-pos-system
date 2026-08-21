import type { Request, Response } from 'express';
import * as userService from '../services/user.service.js';
import { sendCreated, sendPaginated, sendSuccess } from '../utils/api-response.js';
import type { CreateUserInput, UpdateUserInput, UpdateUserStatusInput } from '@restaurant-pos/validation';

export async function createUser(req: Request<{}, {}, CreateUserInput>, res: Response) {
  const creatorId = req.user?.userId?.toString();
  const user = await userService.createUser(req.body, creatorId);
  return sendCreated(res, user, 'User created successfully.');
}

export async function getUsers(req: Request, res: Response) {
  const page = req.query.page ? Number(req.query.page) : undefined;
  const limit = req.query.limit ? Number(req.query.limit) : undefined;
  const search = req.query.search ? String(req.query.search) : undefined;
  const role = req.query.role ? String(req.query.role) : undefined;
  const isActive = req.query.isActive !== undefined ? req.query.isActive === 'true' : undefined;

  const result = await userService.getUsers({ page, limit, search, role, isActive });
  return sendPaginated(res, result.items, result.pagination, 'Users retrieved successfully.');
}

export async function getUserById(req: Request<{ id: string }>, res: Response) {
  const user = await userService.getUserById(req.params.id);
  return sendSuccess(res, user, 'User details retrieved successfully.');
}

export async function updateUser(req: Request<{ id: string }, {}, UpdateUserInput>, res: Response) {
  const updaterId = req.user?.userId?.toString();
  const user = await userService.updateUser(req.params.id, req.body, updaterId);
  return sendSuccess(res, user, 'User updated successfully.');
}

export async function updateUserStatus(req: Request<{ id: string }, {}, UpdateUserStatusInput>, res: Response) {
  const updaterId = req.user?.userId?.toString();
  const user = await userService.updateUserStatus(req.params.id, req.body, updaterId);
  return sendSuccess(res, user, 'User status updated successfully.');
}

export async function deleteUser(req: Request<{ id: string }>, res: Response) {
  const updaterId = req.user?.userId?.toString();
  await userService.deleteUser(req.params.id, updaterId);
  return sendSuccess(res, null, 'User deleted successfully.');
}
