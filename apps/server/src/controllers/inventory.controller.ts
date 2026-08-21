import type { Request, Response } from 'express';
import * as inventoryService from '../services/inventory.service.js';
import { sendCreated, sendPaginated, sendSuccess } from '../utils/api-response.js';
import type {
  CreateInventoryItemInput,
  UpdateInventoryItemInput,
  UpdateInventoryStatusInput,
  CreateSupplierInput,
  UpdateSupplierInput,
  CreatePurchaseInput,
  UpdatePurchaseStatusInput,
  StockAdjustmentInput,
  CreateRecipeInput,
  UpdateRecipeInput,
} from '@restaurant-pos/validation';

// ─── Inventory Items ──────────────────────────────────────────────────────────

export async function getInventoryItems(req: Request, res: Response) {
  const result = await inventoryService.getInventoryItems({
    page: req.query.page ? Number(req.query.page) : undefined,
    limit: req.query.limit ? Number(req.query.limit) : undefined,
    search: req.query.search ? String(req.query.search) : undefined,
    category: req.query.category ? String(req.query.category) : undefined,
    isActive: req.query.isActive !== undefined ? req.query.isActive === 'true' : undefined,
    lowStock: req.query.lowStock === 'true',
    outOfStock: req.query.outOfStock === 'true',
    sortBy: req.query.sortBy ? String(req.query.sortBy) : undefined,
    sortOrder: req.query.sortOrder === 'asc' ? 'asc' : 'desc',
  });
  return sendPaginated(res, result.items, result.pagination, 'Inventory items retrieved successfully.');
}

export async function getInventoryItemById(req: Request<{ id: string }>, res: Response) {
  const item = await inventoryService.getInventoryItemById(req.params.id);
  return sendSuccess(res, item, 'Inventory item retrieved successfully.');
}

export async function createInventoryItem(req: Request<{}, {}, CreateInventoryItemInput>, res: Response) {
  const userId = req.user?.userId?.toString();
  const item = await inventoryService.createInventoryItem(req.body, userId);
  return sendCreated(res, item, 'Inventory item created successfully.');
}

export async function updateInventoryItem(req: Request<{ id: string }, {}, UpdateInventoryItemInput>, res: Response) {
  const userId = req.user?.userId?.toString();
  const item = await inventoryService.updateInventoryItem(req.params.id, req.body, userId);
  return sendSuccess(res, item, 'Inventory item updated successfully.');
}

export async function updateInventoryStatus(req: Request<{ id: string }, {}, UpdateInventoryStatusInput>, res: Response) {
  const userId = req.user?.userId?.toString();
  const item = await inventoryService.updateInventoryItem(req.params.id, { isActive: req.body.isActive }, userId);
  return sendSuccess(res, item, 'Inventory item status updated successfully.');
}

export async function deleteInventoryItem(req: Request<{ id: string }>, res: Response) {
  const userId = req.user?.userId?.toString();
  await inventoryService.deleteInventoryItem(req.params.id, userId);
  return sendSuccess(res, null, 'Inventory item deleted successfully.');
}

export async function getLowStockItems(_req: Request, res: Response) {
  const items = await inventoryService.getLowStockItems();
  return sendSuccess(res, items, 'Low stock items retrieved successfully.');
}

// ─── Suppliers ────────────────────────────────────────────────────────────────

export async function getSuppliers(req: Request, res: Response) {
  const result = await inventoryService.getSuppliers({
    page: req.query.page ? Number(req.query.page) : undefined,
    limit: req.query.limit ? Number(req.query.limit) : undefined,
    search: req.query.search ? String(req.query.search) : undefined,
    isActive: req.query.isActive !== undefined ? req.query.isActive === 'true' : undefined,
  });
  return sendPaginated(res, result.items, result.pagination, 'Suppliers retrieved successfully.');
}

export async function getSupplierById(req: Request<{ id: string }>, res: Response) {
  const s = await inventoryService.getSupplierById(req.params.id);
  return sendSuccess(res, s, 'Supplier retrieved successfully.');
}

export async function createSupplier(req: Request<{}, {}, CreateSupplierInput>, res: Response) {
  const s = await inventoryService.createSupplier(req.body);
  return sendCreated(res, s, 'Supplier created successfully.');
}

export async function updateSupplier(req: Request<{ id: string }, {}, UpdateSupplierInput>, res: Response) {
  const s = await inventoryService.updateSupplier(req.params.id, req.body);
  return sendSuccess(res, s, 'Supplier updated successfully.');
}

// ─── Purchases ────────────────────────────────────────────────────────────────

export async function getPurchases(req: Request, res: Response) {
  const result = await inventoryService.getPurchases({
    page: req.query.page ? Number(req.query.page) : undefined,
    limit: req.query.limit ? Number(req.query.limit) : undefined,
    status: req.query.status ? String(req.query.status) : undefined,
    search: req.query.search ? String(req.query.search) : undefined,
    startDate: req.query.startDate ? String(req.query.startDate) : undefined,
    endDate: req.query.endDate ? String(req.query.endDate) : undefined,
  });
  return sendPaginated(res, result.items, result.pagination, 'Purchases retrieved successfully.');
}

export async function getPurchaseById(req: Request<{ id: string }>, res: Response) {
  const p = await inventoryService.getPurchaseById(req.params.id);
  return sendSuccess(res, p, 'Purchase retrieved successfully.');
}

export async function createPurchase(req: Request<{}, {}, CreatePurchaseInput>, res: Response) {
  const userId = req.user!.userId.toString();
  const p = await inventoryService.createPurchase(req.body, userId);
  return sendCreated(res, p, 'Purchase created successfully.');
}

export async function updatePurchaseStatus(req: Request<{ id: string }, {}, UpdatePurchaseStatusInput>, res: Response) {
  const userId = req.user!.userId.toString();
  const p = await inventoryService.updatePurchaseStatus(req.params.id, req.body, userId);
  return sendSuccess(res, p, 'Purchase status updated successfully.');
}

// ─── Stock Adjustments ────────────────────────────────────────────────────────

export async function adjustStock(req: Request<{}, {}, StockAdjustmentInput>, res: Response) {
  const userId = req.user!.userId.toString();
  const item = await inventoryService.adjustStock(req.body, userId);
  return sendSuccess(res, item, 'Stock adjusted successfully.');
}

// ─── Stock Movements ──────────────────────────────────────────────────────────

export async function getStockMovements(req: Request, res: Response) {
  const result = await inventoryService.getStockMovements({
    page: req.query.page ? Number(req.query.page) : undefined,
    limit: req.query.limit ? Number(req.query.limit) : undefined,
    itemId: req.query.itemId ? String(req.query.itemId) : undefined,
    movementType: req.query.movementType ? String(req.query.movementType) : undefined,
    startDate: req.query.startDate ? String(req.query.startDate) : undefined,
    endDate: req.query.endDate ? String(req.query.endDate) : undefined,
  });
  return sendPaginated(res, result.items, result.pagination, 'Stock movements retrieved successfully.');
}

// ─── Recipes ──────────────────────────────────────────────────────────────────

export async function getRecipes(req: Request, res: Response) {
  const result = await inventoryService.getRecipes({
    page: req.query.page ? Number(req.query.page) : undefined,
    limit: req.query.limit ? Number(req.query.limit) : undefined,
    search: req.query.search ? String(req.query.search) : undefined,
  });
  return sendPaginated(res, result.items, result.pagination, 'Recipes retrieved successfully.');
}

export async function getRecipeById(req: Request<{ id: string }>, res: Response) {
  const r = await inventoryService.getRecipeById(req.params.id);
  return sendSuccess(res, r, 'Recipe retrieved successfully.');
}

export async function createRecipe(req: Request<{}, {}, CreateRecipeInput>, res: Response) {
  const userId = req.user?.userId?.toString();
  const r = await inventoryService.createRecipe(req.body, userId);
  return sendCreated(res, r, 'Recipe created successfully.');
}

export async function updateRecipe(req: Request<{ id: string }, {}, UpdateRecipeInput>, res: Response) {
  const userId = req.user?.userId?.toString();
  const r = await inventoryService.updateRecipe(req.params.id, req.body, userId);
  return sendSuccess(res, r, 'Recipe updated successfully.');
}

export async function deleteRecipe(req: Request<{ id: string }>, res: Response) {
  await inventoryService.deleteRecipe(req.params.id);
  return sendSuccess(res, null, 'Recipe deleted successfully.');
}

// ─── Inventory Dashboard ──────────────────────────────────────────────────────

export async function getInventoryDashboard(_req: Request, res: Response) {
  const data = await inventoryService.getInventoryDashboard();
  return sendSuccess(res, data, 'Inventory dashboard data retrieved successfully.');
}
