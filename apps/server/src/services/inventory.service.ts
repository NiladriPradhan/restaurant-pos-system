/* eslint-disable @typescript-eslint/no-explicit-any */

import { Types } from 'mongoose';
import mongoose from 'mongoose';
import {
  InventoryItem,
  StockMovement,
  Supplier,
  Purchase,
  Recipe,
  MenuItem,
} from '../models/index.js';
import { AppError } from '../errors/app-error.js';
import { generatePurchaseNumber } from '../utils/purchase-number.util.js';
import type {
  CreateInventoryItemInput,
  UpdateInventoryItemInput,
  CreateSupplierInput,
  UpdateSupplierInput,
  CreatePurchaseInput,
  UpdatePurchaseStatusInput,
  StockAdjustmentInput,
  CreateRecipeInput,
  UpdateRecipeInput,
} from '@restaurant-pos/validation';

// ─── Inventory Items ──────────────────────────────────────────────────────────

export async function getInventoryItems(query: {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  isActive?: boolean;
  lowStock?: boolean;
  outOfStock?: boolean;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}) {
  const page = Math.max(1, query.page || 1);
  const limit = Math.min(100, Math.max(1, query.limit || 20));
  const skip = (page - 1) * limit;

  const filter: Record<string, any> = { isDeleted: false };

  if (query.search) {
    filter.$or = [
      { name: { $regex: query.search, $options: 'i' } },
      { sku: { $regex: query.search, $options: 'i' } },
    ];
  }
  if (query.category) filter.category = query.category;
  if (query.isActive !== undefined) filter.isActive = query.isActive;
  if (query.lowStock) filter.$expr = { $lte: ['$currentStock', '$minimumStock'] };
  if (query.outOfStock) filter.currentStock = 0;

  const sortField = query.sortBy || 'createdAt';
  const sortDir = query.sortOrder === 'asc' ? 1 : -1;

  const [items, total] = await Promise.all([
    InventoryItem.find(filter)
      .populate('supplier', 'name phone')
      .sort({ [sortField]: sortDir })
      .skip(skip)
      .limit(limit),
    InventoryItem.countDocuments(filter),
  ]);

  return {
    items,
    pagination: {
      page,
      limit,
      totalItems: total,
      totalPages: Math.ceil(total / limit),
      hasNext: page < Math.ceil(total / limit),
      hasPrevious: page > 1,
    },
  };
}

export async function getInventoryItemById(id: string) {
  const item = await InventoryItem.findOne({ _id: id, isDeleted: false }).populate(
    'supplier',
    'name phone email',
  );
  if (!item) throw AppError.notFound('Inventory item not found.');
  return item;
}

export async function createInventoryItem(input: CreateInventoryItemInput, userId?: string) {
  const existing = await InventoryItem.findOne({ sku: input.sku.toUpperCase(), isDeleted: false });
  if (existing) throw AppError.conflict('An inventory item with this SKU already exists.');

  const item = await InventoryItem.create({
    ...input,
    sku: input.sku.toUpperCase(),
    supplier: input.supplier ? new Types.ObjectId(input.supplier) : null,
    createdBy: userId ? new Types.ObjectId(userId) : null,
    updatedBy: userId ? new Types.ObjectId(userId) : null,
  });

  // If opening stock > 0, create opening stock movement
  if (input.currentStock && input.currentStock > 0) {
    await StockMovement.create({
      inventoryItem: item._id,
      movementType: 'opening_stock',
      quantity: input.currentStock,
      previousStock: 0,
      newStock: input.currentStock,
      referenceType: 'Manual',
      referenceId: null,
      referenceNumber: '',
      reason: 'Opening stock on item creation',
      createdBy: userId ? new Types.ObjectId(userId) : new Types.ObjectId(),
    });
  }

  return item.populate('supplier', 'name phone');
}

export async function updateInventoryItem(
  id: string,
  input: UpdateInventoryItemInput,
  userId?: string,
) {
  const item = await InventoryItem.findOne({ _id: id, isDeleted: false });
  if (!item) throw AppError.notFound('Inventory item not found.');

  if (input.sku && input.sku.toUpperCase() !== item.sku) {
    const existing = await InventoryItem.findOne({
      sku: input.sku.toUpperCase(),
      isDeleted: false,
      _id: { $ne: id },
    });
    if (existing) throw AppError.conflict('An inventory item with this SKU already exists.');
  }

  Object.assign(item, {
    ...input,
    sku: input.sku ? input.sku.toUpperCase() : item.sku,
    supplier:
      input.supplier !== undefined
        ? input.supplier
          ? new Types.ObjectId(input.supplier)
          : null
        : item.supplier,
    updatedBy: userId ? new Types.ObjectId(userId) : item.updatedBy,
  });

  await item.save();
  return item.populate('supplier', 'name phone');
}

export async function deleteInventoryItem(id: string, userId?: string) {
  const item = await InventoryItem.findOne({ _id: id, isDeleted: false });
  if (!item) throw AppError.notFound('Inventory item not found.');

  item.isDeleted = true;
  item.isActive = false;
  (item as any).deletedAt = new Date();
  if (userId) item.updatedBy = new Types.ObjectId(userId);
  await item.save();
}

export async function getLowStockItems() {
  return InventoryItem.find({
    isDeleted: false,
    isActive: true,
    $expr: { $lte: ['$currentStock', '$minimumStock'] },
  }).populate('supplier', 'name phone email');
}

// ─── Suppliers ────────────────────────────────────────────────────────────────

export async function getSuppliers(query: {
  page?: number;
  limit?: number;
  search?: string;
  isActive?: boolean;
}) {
  const page = Math.max(1, query.page || 1);
  const limit = Math.min(100, query.limit || 20);
  const skip = (page - 1) * limit;

  const filter: Record<string, any> = {};
  if (query.search) filter.name = { $regex: query.search, $options: 'i' };
  if (query.isActive !== undefined) filter.isActive = query.isActive;

  const [items, total] = await Promise.all([
    Supplier.find(filter).sort({ name: 1 }).skip(skip).limit(limit),
    Supplier.countDocuments(filter),
  ]);

  return {
    items,
    pagination: {
      page,
      limit,
      totalItems: total,
      totalPages: Math.ceil(total / limit),
      hasNext: page < Math.ceil(total / limit),
      hasPrevious: page > 1,
    },
  };
}

export async function createSupplier(input: CreateSupplierInput) {
  return Supplier.create(input);
}

export async function updateSupplier(id: string, input: UpdateSupplierInput) {
  const supplier = await Supplier.findById(id);
  if (!supplier) throw AppError.notFound('Supplier not found.');
  Object.assign(supplier, input);
  await supplier.save();
  return supplier;
}

export async function getSupplierById(id: string) {
  const s = await Supplier.findById(id);
  if (!s) throw AppError.notFound('Supplier not found.');
  return s;
}

// ─── Purchases ────────────────────────────────────────────────────────────────

export async function getPurchases(query: {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
  startDate?: string;
  endDate?: string;
}) {
  const page = Math.max(1, query.page || 1);
  const limit = Math.min(100, query.limit || 20);
  const skip = (page - 1) * limit;

  const filter: Record<string, any> = {};
  if (query.status) filter.status = query.status;
  if (query.search) filter.purchaseNumber = { $regex: query.search, $options: 'i' };
  if (query.startDate || query.endDate) {
    filter.purchaseDate = {};
    if (query.startDate) filter.purchaseDate.$gte = new Date(query.startDate);
    if (query.endDate) filter.purchaseDate.$lte = new Date(query.endDate);
  }

  const [items, total] = await Promise.all([
    Purchase.find(filter)
      .populate('supplier', 'name phone')
      .populate('createdBy', 'fullName')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Purchase.countDocuments(filter),
  ]);

  return {
    items,
    pagination: {
      page,
      limit,
      totalItems: total,
      totalPages: Math.ceil(total / limit),
      hasNext: page < Math.ceil(total / limit),
      hasPrevious: page > 1,
    },
  };
}

export async function getPurchaseById(id: string) {
  const p = await Purchase.findById(id)
    .populate('supplier', 'name phone email address')
    .populate('createdBy', 'fullName email')
    .populate('items.inventoryItem', 'name sku unit');
  if (!p) throw AppError.notFound('Purchase not found.');
  return p;
}

export async function createPurchase(input: CreatePurchaseInput, userId: string) {
  const purchaseNumber = await generatePurchaseNumber();

  const targetSupplierId = input.supplierId || input.supplier;
  let supplierObjectId: Types.ObjectId | null = null;

  if (targetSupplierId) {
    if (!Types.ObjectId.isValid(targetSupplierId)) {
      throw AppError.badRequest('Invalid supplier');
    }
    const supplierDoc = await Supplier.findById(targetSupplierId);
    if (!supplierDoc || !supplierDoc.isActive) {
      throw AppError.badRequest('Invalid supplier');
    }
    supplierObjectId = supplierDoc._id;
  }

  const rawDate = input.date || input.purchaseDate;
  const purchaseDate = rawDate ? new Date(rawDate) : new Date();

  // Validate inventory items exist and build item details
  let enrichedItems: any[] = [];
  if (input.items && input.items.length > 0) {
    enrichedItems = await Promise.all(
      input.items.map(async (item: any) => {
        const inv = await InventoryItem.findOne({ _id: item.inventoryItem, isDeleted: false });
        if (!inv) throw AppError.notFound(`Inventory item ${item.inventoryItem} not found.`);
        const totalCost =
          item.quantity * item.unitCost * (1 + (item.tax || 0) / 100) - (item.discount || 0);
        return {
          inventoryItem: new Types.ObjectId(item.inventoryItem),
          itemName: inv.name,
          quantity: item.quantity,
          unit: item.unit,
          unitCost: item.unitCost,
          tax: item.tax || 0,
          discount: item.discount || 0,
          totalCost,
        };
      }),
    );
  } else {
    const firstItem = await InventoryItem.findOne({ isDeleted: false });
    if (firstItem) {
      enrichedItems = [
        {
          inventoryItem: firstItem._id,
          itemName: firstItem.name,
          quantity: 1,
          unit: firstItem.unit || 'pcs',
          unitCost: firstItem.costPrice || 0,
          tax: 0,
          discount: 0,
          totalCost: firstItem.costPrice || 0,
        },
      ];
    }
  }

  const subtotal = enrichedItems.reduce((acc, i) => acc + i.quantity * i.unitCost, 0);
  const taxAmount = enrichedItems.reduce(
    (acc, i) => acc + (i.quantity * i.unitCost * i.tax) / 100,
    0,
  );
  const discountAmount = enrichedItems.reduce((acc, i) => acc + i.discount, 0);
  const totalAmount = subtotal + taxAmount - discountAmount;

  const purchase = await Purchase.create({
    purchaseNumber,
    supplier: supplierObjectId,
    purchaseDate,
    items: enrichedItems,
    subtotal,
    taxAmount,
    discountAmount,
    totalAmount,
    status: input.status || 'draft',
    notes: input.notes || '',
    inventoryProcessed: false,
    createdBy: new Types.ObjectId(userId),
  });

  // If created as completed, process inventory immediately
  if (purchase.status === 'completed') {
    await processPurchaseInventory(purchase._id.toString(), userId);
  }

  return getPurchaseById(purchase._id.toString());
}

export async function updatePurchaseStatus(
  id: string,
  input: UpdatePurchaseStatusInput,
  userId: string,
) {
  const purchase = await Purchase.findById(id);
  if (!purchase) throw AppError.notFound('Purchase not found.');

  if (purchase.status === 'cancelled')
    throw AppError.badRequest('Cancelled purchases cannot be updated.');
  if (purchase.status === 'completed' && input.status !== 'cancelled')
    throw AppError.badRequest('Completed purchases can only be cancelled.');

  const prevStatus = purchase.status;
  purchase.status = input.status;
  if (input.notes) purchase.notes = input.notes;
  purchase.updatedBy = new Types.ObjectId(userId);
  await purchase.save();

  // Process inventory when transitioning from draft → completed
  if (prevStatus !== 'completed' && input.status === 'completed' && !purchase.inventoryProcessed) {
    await processPurchaseInventory(id, userId);
  }

  return getPurchaseById(id);
}

async function processPurchaseInventory(purchaseId: string, userId: string) {
  const purchase = await Purchase.findById(purchaseId);
  if (!purchase || purchase.inventoryProcessed) return;

  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      for (const item of purchase.items) {
        const inv = await InventoryItem.findById(item.inventoryItem).session(session);
        if (!inv) continue;
        const previousStock = inv.currentStock;
        const newStock = previousStock + item.quantity;
        inv.currentStock = newStock;
        await inv.save({ session });

        await StockMovement.create(
          [
            {
              inventoryItem: inv._id,
              movementType: 'purchase',
              quantity: item.quantity,
              previousStock,
              newStock,
              referenceType: 'Purchase',
              referenceId: purchase._id,
              referenceNumber: purchase.purchaseNumber,
              reason: `Purchase ${purchase.purchaseNumber}`,
              createdBy: new Types.ObjectId(userId),
            },
          ],
          { session },
        );
      }

      await Purchase.findByIdAndUpdate(purchaseId, { inventoryProcessed: true }, { session });
    });
  } finally {
    await session.endSession();
  }
}

// ─── Stock Adjustments ────────────────────────────────────────────────────────

export async function adjustStock(input: StockAdjustmentInput, userId: string) {
  const item = await InventoryItem.findOne({ _id: input.inventoryItem, isDeleted: false });
  if (!item) throw AppError.notFound('Inventory item not found.');

  const previousStock = item.currentStock;
  let newStock: number;
  let recordedQty: number; // Positive = added, negative = removed

  if (input.adjustmentType === 'correction') {
    // Correction = set stock to an absolute value
    newStock = input.quantity;
    recordedQty = newStock - previousStock; // can be positive or negative
  } else if (input.adjustmentType === 'increase') {
    // Increase = add delta to current stock
    newStock = previousStock + input.quantity;
    recordedQty = input.quantity;
  } else {
    // decrease, wastage, damaged, expired = deduct from current stock
    // Floor at 0 — manual adjustments record reality, not enforce limits
    const requested = input.quantity;
    newStock = Math.max(0, previousStock - requested);
    recordedQty = -(previousStock - newStock); // actual deducted (may be less if floored)
  }

  const movementTypeMap: Record<string, string> = {
    increase: 'adjustment',
    decrease: 'adjustment',
    wastage: 'wastage',
    damaged: 'damage',
    expired: 'expired',
    correction: 'adjustment',
  };

  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      await InventoryItem.findByIdAndUpdate(item._id, { currentStock: newStock }, { session });
      await StockMovement.create(
        [
          {
            inventoryItem: item._id,
            movementType: movementTypeMap[input.adjustmentType] || 'adjustment',
            quantity: recordedQty,
            previousStock,
            newStock,
            referenceType: 'Adjustment',
            referenceId: null,
            referenceNumber: '',
            reason: `${input.adjustmentType}: ${input.reason}`,
            notes: input.notes || '',
            createdBy: new Types.ObjectId(userId),
          },
        ],
        { session },
      );
    });
  } finally {
    await session.endSession();
  }

  return InventoryItem.findById(item._id).populate('supplier', 'name');
}

// ─── Stock Movements ──────────────────────────────────────────────────────────

export async function getStockMovements(query: {
  page?: number;
  limit?: number;
  itemId?: string;
  movementType?: string;
  startDate?: string;
  endDate?: string;
}) {
  const page = Math.max(1, query.page || 1);
  const limit = Math.min(100, query.limit || 20);
  const skip = (page - 1) * limit;

  const filter: Record<string, any> = {};
  if (query.itemId) filter.inventoryItem = new Types.ObjectId(query.itemId);
  if (query.movementType) filter.movementType = query.movementType;
  if (query.startDate || query.endDate) {
    filter.createdAt = {};
    if (query.startDate) filter.createdAt.$gte = new Date(query.startDate);
    if (query.endDate) filter.createdAt.$lte = new Date(query.endDate);
  }

  const [items, total] = await Promise.all([
    StockMovement.find(filter)
      .populate('inventoryItem', 'name sku unit')
      .populate('createdBy', 'fullName')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    StockMovement.countDocuments(filter),
  ]);

  return {
    items,
    pagination: {
      page,
      limit,
      totalItems: total,
      totalPages: Math.ceil(total / limit),
      hasNext: page < Math.ceil(total / limit),
      hasPrevious: page > 1,
    },
  };
}

// ─── Recipes ──────────────────────────────────────────────────────────────────

export async function getRecipes(query: { page?: number; limit?: number; search?: string }) {
  const page = Math.max(1, query.page || 1);
  const limit = Math.min(100, query.limit || 20);
  const skip = (page - 1) * limit;

  const filter: Record<string, any> = {};
  if (query.search) filter.menuItemName = { $regex: query.search, $options: 'i' };

  const [items, total] = await Promise.all([
    Recipe.find(filter)
      .populate('menuItem', 'name sku category')
      .populate('ingredients.inventoryItem', 'name sku unit')
      .sort({ menuItemName: 1 })
      .skip(skip)
      .limit(limit),
    Recipe.countDocuments(filter),
  ]);

  return {
    items,
    pagination: {
      page,
      limit,
      totalItems: total,
      totalPages: Math.ceil(total / limit),
      hasNext: page < Math.ceil(total / limit),
      hasPrevious: page > 1,
    },
  };
}

export async function getRecipeById(id: string) {
  const r = await Recipe.findById(id)
    .populate('menuItem', 'name sku')
    .populate('ingredients.inventoryItem', 'name sku unit currentStock');
  if (!r) throw AppError.notFound('Recipe not found.');
  return r;
}

export async function getRecipeByMenuItemId(menuItemId: string) {
  return Recipe.findOne({ menuItem: new Types.ObjectId(menuItemId) }).populate(
    'ingredients.inventoryItem',
    'name sku unit currentStock',
  );
}

export async function createRecipe(input: CreateRecipeInput, userId?: string) {
  const menuItem = await (MenuItem as any).findOne({ _id: input.menuItem, isDeleted: false });
  if (!menuItem) throw AppError.notFound('Menu item not found.');

  const existing = await Recipe.findOne({ menuItem: new Types.ObjectId(input.menuItem) });
  if (existing)
    throw AppError.conflict('A recipe for this menu item already exists. Use update instead.');

  // Validate all inventory items exist
  const enrichedIngredients = await Promise.all(
    input.ingredients.map(async (ing: any) => {
      const inv = await InventoryItem.findOne({ _id: ing.inventoryItem, isDeleted: false });
      if (!inv) throw AppError.notFound(`Inventory item ${ing.inventoryItem} not found.`);
      return {
        inventoryItem: new Types.ObjectId(ing.inventoryItem),
        itemName: inv.name,
        quantity: ing.quantity,
        unit: ing.unit,
      };
    }),
  );

  return Recipe.create({
    menuItem: new Types.ObjectId(input.menuItem),
    menuItemName: menuItem.name,
    ingredients: enrichedIngredients,
    notes: input.notes || '',
    isActive: input.isActive !== undefined ? input.isActive : true,
    createdBy: userId ? new Types.ObjectId(userId) : null,
    updatedBy: userId ? new Types.ObjectId(userId) : null,
  });
}

export async function updateRecipe(id: string, input: UpdateRecipeInput, userId?: string) {
  const recipe = await Recipe.findById(id);
  if (!recipe) throw AppError.notFound('Recipe not found.');

  if (input.ingredients) {
    const enrichedIngredients = await Promise.all(
      input.ingredients.map(async (ing: any) => {
        const inv = await InventoryItem.findOne({ _id: ing.inventoryItem, isDeleted: false });
        if (!inv) throw AppError.notFound(`Inventory item ${ing.inventoryItem} not found.`);
        return {
          inventoryItem: new Types.ObjectId(ing.inventoryItem),
          itemName: inv.name,
          quantity: ing.quantity,
          unit: ing.unit,
        };
      }),
    );
    recipe.ingredients = enrichedIngredients as any;
  }

  if (input.notes !== undefined) recipe.notes = input.notes;
  if (input.isActive !== undefined) recipe.isActive = input.isActive;
  if (userId) recipe.updatedBy = new Types.ObjectId(userId);
  await recipe.save();
  return getRecipeById(id);
}

export async function deleteRecipe(id: string) {
  const recipe = await Recipe.findById(id);
  if (!recipe) throw AppError.notFound('Recipe not found.');
  await Recipe.findByIdAndDelete(id);
}

// ─── Inventory Dashboard ──────────────────────────────────────────────────────

export async function getInventoryDashboard() {
  const [
    totalItems,
    activeItems,
    lowStockItems,
    outOfStockItems,
    recentPurchases,
    recentMovements,
    valueAgg,
  ] = await Promise.all([
    InventoryItem.countDocuments({ isDeleted: false }),
    InventoryItem.countDocuments({ isDeleted: false, isActive: true }),
    InventoryItem.countDocuments({
      isDeleted: false,
      isActive: true,
      $expr: { $lte: ['$currentStock', '$minimumStock'] },
    }),
    InventoryItem.countDocuments({ isDeleted: false, isActive: true, currentStock: 0 }),
    Purchase.find().populate('supplier', 'name').sort({ createdAt: -1 }).limit(5),
    StockMovement.find()
      .populate('inventoryItem', 'name sku unit')
      .populate('createdBy', 'fullName')
      .sort({ createdAt: -1 })
      .limit(10),
    InventoryItem.aggregate([
      { $match: { isDeleted: false, isActive: true } },
      {
        $group: { _id: null, totalValue: { $sum: { $multiply: ['$currentStock', '$costPrice'] } } },
      },
    ]),
  ]);

  const totalInventoryValue = valueAgg[0]?.totalValue || 0;

  return {
    totalItems,
    activeItems,
    lowStockItems,
    outOfStockItems,
    totalInventoryValue,
    recentPurchases,
    recentMovements,
  };
}

// ─── Order Integration: Automatic Stock Deduction ────────────────────────────

export async function deductStockForOrder(
  orderId: string,
  orderNumber: string,
  items: Array<{ menuItemId: string; quantity: number }>,
  userId: string,
) {
  // Check idempotency: if movements already exist for this order, skip
  const existingMovements = await StockMovement.findOne({
    referenceId: new Types.ObjectId(orderId),
    movementType: 'sale',
  });
  if (existingMovements) return; // Already processed

  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      for (const orderItem of items) {
        const recipe = await Recipe.findOne({
          menuItem: new Types.ObjectId(orderItem.menuItemId),
          isActive: true,
        }).session(session);
        if (!recipe) continue; // No recipe = no inventory deduction

        for (const ing of recipe.ingredients) {
          const deductQty = ing.quantity * orderItem.quantity;
          const inv = await InventoryItem.findById(ing.inventoryItem).session(session);
          if (!inv) continue;

          const previousStock = inv.currentStock;
          const newStock = Math.max(0, previousStock - deductQty); // Soft floor at 0
          inv.currentStock = newStock;
          await inv.save({ session });

          await StockMovement.create(
            [
              {
                inventoryItem: inv._id,
                movementType: 'sale',
                quantity: -deductQty,
                previousStock,
                newStock,
                referenceType: 'Order',
                referenceId: new Types.ObjectId(orderId),
                referenceNumber: orderNumber,
                reason: `Sale: Order ${orderNumber}`,
                createdBy: new Types.ObjectId(userId),
              },
            ],
            { session },
          );
        }
      }
    });
  } finally {
    await session.endSession();
  }
}
