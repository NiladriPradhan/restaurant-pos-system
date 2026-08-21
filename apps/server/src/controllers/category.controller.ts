import type { Request, Response } from 'express';
import * as categoryService from '../services/category.service.js';
import { sendCreated, sendPaginated, sendSuccess } from '../utils/api-response.js';
import type { CreateCategoryInput, UpdateCategoryInput, UpdateCategoryStatusInput } from '@restaurant-pos/validation';

export async function createCategory(req: Request<{}, {}, CreateCategoryInput>, res: Response) {
  const userId = req.user?.userId?.toString();
  const category = await categoryService.createCategory(req.body, userId);
  return sendCreated(res, category, 'Category created successfully.');
}

export async function getCategories(req: Request, res: Response) {
  const page = req.query.page ? Number(req.query.page) : undefined;
  const limit = req.query.limit ? Number(req.query.limit) : undefined;
  const search = req.query.search ? String(req.query.search) : undefined;
  const isActive = req.query.isActive !== undefined ? req.query.isActive === 'true' : undefined;
  const status = req.query.status ? String(req.query.status) : undefined;
  const sortBy = req.query.sortBy ? String(req.query.sortBy) : undefined;
  const sortOrder = req.query.sortOrder === 'desc' ? 'desc' : 'asc';

  const result = await categoryService.getCategories({
    page,
    limit,
    search,
    isActive,
    status,
    sortBy,
    sortOrder,
  });

  return sendPaginated(res, result.items, result.pagination, 'Categories retrieved successfully.');
}

export async function getCategoryById(req: Request<{ id: string }>, res: Response) {
  const category = await categoryService.getCategoryById(req.params.id);
  return sendSuccess(res, category, 'Category retrieved successfully.');
}

export async function updateCategory(req: Request<{ id: string }, {}, UpdateCategoryInput>, res: Response) {
  const userId = req.user?.userId?.toString();
  const category = await categoryService.updateCategory(req.params.id, req.body, userId);
  return sendSuccess(res, category, 'Category updated successfully.');
}

export async function updateCategoryStatus(
  req: Request<{ id: string }, {}, UpdateCategoryStatusInput>,
  res: Response,
) {
  const userId = req.user?.userId?.toString();
  const category = await categoryService.updateCategoryStatus(req.params.id, req.body, userId);
  return sendSuccess(res, category, 'Category status updated successfully.');
}

export async function deleteCategory(req: Request<{ id: string }>, res: Response) {
  const userId = req.user?.userId?.toString();
  await categoryService.deleteCategory(req.params.id, userId);
  return sendSuccess(res, null, 'Category deleted successfully.');
}
