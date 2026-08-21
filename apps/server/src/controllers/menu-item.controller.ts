import type { Request, Response } from 'express';
import * as menuItemService from '../services/menu-item.service.js';
import { sendCreated, sendPaginated, sendSuccess } from '../utils/api-response.js';
import type {
  CreateMenuItemInput,
  UpdateMenuItemInput,
  UpdateMenuAvailabilityInput,
} from '@restaurant-pos/validation';

export async function createMenuItem(
  req: Request<object, object, CreateMenuItemInput>,
  res: Response,
) {
  const userId = req.user?.userId?.toString();
  const menuItem = await menuItemService.createMenuItem(req.body, userId);
  return sendCreated(res, menuItem, 'Menu item created successfully.');
}

export async function getMenuItems(req: Request, res: Response) {
  const page = req.query.page ? Number(req.query.page) : undefined;
  const limit = req.query.limit ? Number(req.query.limit) : undefined;
  const search = req.query.search ? String(req.query.search) : undefined;
  const category = req.query.category ? String(req.query.category) : undefined;
  const available = req.query.available !== undefined ? req.query.available === 'true' : undefined;
  const itemType = req.query.itemType ? (String(req.query.itemType) as any) : undefined;
  const sortBy = req.query.sortBy ? String(req.query.sortBy) : undefined;
  const sortOrder = req.query.sortOrder === 'desc' ? 'desc' : 'asc';
  const minPrice = req.query.minPrice ? Number(req.query.minPrice) : undefined;
  const maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : undefined;

  const result = await menuItemService.getMenuItems({
    page,
    limit,
    search,
    category,
    available,
    itemType,
    sortBy,
    sortOrder,
    minPrice,
    maxPrice,
  });

  return sendPaginated(res, result.items, result.pagination, 'Menu items retrieved successfully.');
}

export async function getMenuItemById(req: Request<{ id: string }>, res: Response) {
  const menuItem = await menuItemService.getMenuItemById(req.params.id);
  return sendSuccess(res, menuItem, 'Menu item retrieved successfully.');
}

export async function updateMenuItem(
  req: Request<{ id: string }, {}, UpdateMenuItemInput>,
  res: Response,
) {
  const userId = req.user?.userId?.toString();
  const menuItem = await menuItemService.updateMenuItem(req.params.id, req.body, userId);
  return sendSuccess(res, menuItem, 'Menu item updated successfully.');
}

export async function updateMenuAvailability(
  req: Request<{ id: string }, {}, UpdateMenuAvailabilityInput>,
  res: Response,
) {
  const userId = req.user?.userId?.toString();
  const menuItem = await menuItemService.updateMenuAvailability(req.params.id, req.body, userId);
  return sendSuccess(res, menuItem, 'Menu item availability updated successfully.');
}

export async function deleteMenuItem(req: Request<{ id: string }>, res: Response) {
  const userId = req.user?.userId?.toString();
  await menuItemService.deleteMenuItem(req.params.id, userId);
  return sendSuccess(res, null, 'Menu item deleted successfully.');
}
