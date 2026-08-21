import { Router } from 'express';
import { authenticate } from '../middlewares/authenticate.js';
import { requirePermission } from '../middlewares/require-permission.js';
import { asyncHandler } from '../utils/async-handler.js';
import { validate } from '../validators/validate.js';
import { PERMISSIONS } from '@restaurant-pos/constants';
import {
  createInventoryItemSchema,
  updateInventoryItemSchema,
  updateInventoryStatusSchema,
  createSupplierSchema,
  updateSupplierSchema,
  createPurchaseSchema,
  updatePurchaseStatusSchema,
  stockAdjustmentSchema,
  createRecipeSchema,
  updateRecipeSchema,
} from '@restaurant-pos/validation';
import {
  getInventoryItems,
  getInventoryItemById,
  createInventoryItem,
  updateInventoryItem,
  updateInventoryStatus,
  deleteInventoryItem,
  getLowStockItems,
  getSuppliers,
  getSupplierById,
  createSupplier,
  updateSupplier,
  getPurchases,
  getPurchaseById,
  createPurchase,
  updatePurchaseStatus,
  adjustStock,
  getStockMovements,
  getRecipes,
  getRecipeById,
  createRecipe,
  updateRecipe,
  deleteRecipe,
  getInventoryDashboard,
} from '../controllers/inventory.controller.js';

export const inventoryRouter = Router();

// All inventory routes require authentication
inventoryRouter.use(authenticate);

// ─── Dashboard ────────────────────────────────────────────────────────────────
inventoryRouter.get('/dashboard', requirePermission(PERMISSIONS.INVENTORY_DASHBOARD), asyncHandler(getInventoryDashboard));

// ─── Low Stock ────────────────────────────────────────────────────────────────
inventoryRouter.get('/low-stock', requirePermission(PERMISSIONS.INVENTORY_READ), asyncHandler(getLowStockItems));

// ─── Inventory Items ──────────────────────────────────────────────────────────
inventoryRouter.get('/items', requirePermission(PERMISSIONS.INVENTORY_READ), asyncHandler(getInventoryItems));
inventoryRouter.get('/items/:id', requirePermission(PERMISSIONS.INVENTORY_READ), asyncHandler(getInventoryItemById));
inventoryRouter.post('/items', requirePermission(PERMISSIONS.INVENTORY_CREATE), validate(createInventoryItemSchema), asyncHandler(createInventoryItem));
inventoryRouter.put('/items/:id', requirePermission(PERMISSIONS.INVENTORY_UPDATE), validate(updateInventoryItemSchema), asyncHandler(updateInventoryItem));
inventoryRouter.patch('/items/:id/status', requirePermission(PERMISSIONS.INVENTORY_UPDATE), validate(updateInventoryStatusSchema), asyncHandler(updateInventoryStatus));
inventoryRouter.delete('/items/:id', requirePermission(PERMISSIONS.INVENTORY_DELETE), asyncHandler(deleteInventoryItem));

// ─── Suppliers ────────────────────────────────────────────────────────────────
inventoryRouter.get('/suppliers', requirePermission(PERMISSIONS.SUPPLIER_READ), asyncHandler(getSuppliers));
inventoryRouter.get('/suppliers/:id', requirePermission(PERMISSIONS.SUPPLIER_READ), asyncHandler(getSupplierById));
inventoryRouter.post('/suppliers', requirePermission(PERMISSIONS.SUPPLIER_CREATE), validate(createSupplierSchema), asyncHandler(createSupplier));
inventoryRouter.put('/suppliers/:id', requirePermission(PERMISSIONS.SUPPLIER_UPDATE), validate(updateSupplierSchema), asyncHandler(updateSupplier));

// ─── Purchases ────────────────────────────────────────────────────────────────
inventoryRouter.get('/purchases', requirePermission(PERMISSIONS.PURCHASE_READ), asyncHandler(getPurchases));
inventoryRouter.get('/purchases/:id', requirePermission(PERMISSIONS.PURCHASE_READ), asyncHandler(getPurchaseById));
inventoryRouter.post('/purchases', requirePermission(PERMISSIONS.PURCHASE_CREATE), validate(createPurchaseSchema), asyncHandler(createPurchase));
inventoryRouter.patch('/purchases/:id/status', requirePermission(PERMISSIONS.PURCHASE_UPDATE), validate(updatePurchaseStatusSchema), asyncHandler(updatePurchaseStatus));

// ─── Stock Adjustments ────────────────────────────────────────────────────────
inventoryRouter.post('/adjustments', requirePermission(PERMISSIONS.STOCK_ADJUST), validate(stockAdjustmentSchema), asyncHandler(adjustStock));

// ─── Stock Movements ──────────────────────────────────────────────────────────
inventoryRouter.get('/movements', requirePermission(PERMISSIONS.STOCK_MOVEMENTS_READ), asyncHandler(getStockMovements));

// ─── Recipes ──────────────────────────────────────────────────────────────────
inventoryRouter.get('/recipes', requirePermission(PERMISSIONS.RECIPE_READ), asyncHandler(getRecipes));
inventoryRouter.get('/recipes/:id', requirePermission(PERMISSIONS.RECIPE_READ), asyncHandler(getRecipeById));
inventoryRouter.post('/recipes', requirePermission(PERMISSIONS.RECIPE_CREATE), validate(createRecipeSchema), asyncHandler(createRecipe));
inventoryRouter.put('/recipes/:id', requirePermission(PERMISSIONS.RECIPE_UPDATE), validate(updateRecipeSchema), asyncHandler(updateRecipe));
inventoryRouter.delete('/recipes/:id', requirePermission(PERMISSIONS.RECIPE_DELETE), asyncHandler(deleteRecipe));
