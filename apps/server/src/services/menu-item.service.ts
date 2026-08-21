/* eslint-disable @typescript-eslint/no-explicit-any */

import { MenuItem, Category } from '../models/index.js';
import { AppError } from '../errors/app-error.js';
import { buildPaginationMeta } from '../utils/api-response.js';
import type { PaginationMeta } from '@restaurant-pos/types';
import type {
  CreateMenuItemInput,
  UpdateMenuItemInput,
  UpdateMenuAvailabilityInput,
  MenuItemType,
} from '@restaurant-pos/validation';

export interface MenuQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  available?: boolean;
  itemType?: MenuItemType;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  minPrice?: number;
  maxPrice?: number;
}

async function generateUniqueSKU(categoryName?: string): Promise<string> {
  const prefix =
    (categoryName || 'ITEM')
      .replace(/[^a-zA-Z0-9]/g, '')
      .substring(0, 3)
      .toUpperCase() || 'ITM';

  const count = await MenuItem.countDocuments();
  let candidate = `${prefix}${(count + 1).toString().padStart(3, '0')}`;

  let exists = await MenuItem.findOne({ sku: candidate, isDeleted: false });
  let attempts = 0;
  while (exists && attempts < 10) {
    candidate = `${prefix}${Math.floor(100 + Math.random() * 900)}`;
    exists = await MenuItem.findOne({ sku: candidate, isDeleted: false });
    attempts++;
  }
  return candidate;
}

export async function createMenuItem(input: CreateMenuItemInput, userId?: string) {
  // Validate category existence
  const category = await Category.findOne({ _id: input.category, isDeleted: false });
  if (!category) {
    throw AppError.notFound('Category not found.');
  }

  // Validate price
  if (input.price <= 0) {
    throw AppError.badRequest('Price must be greater than zero.');
  }

  let sku = input.sku?.trim();
  if (sku) {
    const existingSku = await MenuItem.findOne({ sku, isDeleted: false });
    if (existingSku) {
      throw AppError.conflict('SKU already exists.');
    }
  } else {
    sku = await generateUniqueSKU(category.name);
  }

  const menuItem = await MenuItem.create({
    name: input.name.trim(),
    category: category._id,
    sku,
    price: input.price,
    costPrice: input.costPrice || 0,
    taxPercentage: input.taxPercentage || 0,
    discount: input.discount || 0,
    preparationTime: input.preparationTime || 0,
    itemType: input.itemType || 'Veg',
    image: input.image || '',
    description: input.description || '',
    available: input.available !== undefined ? input.available : true,
    featured: input.featured !== undefined ? input.featured : false,
    createdBy: userId || null,
    updatedBy: userId || null,
  });

  return menuItem.populate('category', 'name image');
}

export async function getMenuItems(
  params: MenuQueryParams = {},
): Promise<{ items: any[]; pagination: PaginationMeta }> {
  const page = Math.max(1, params.page || 1);
  const limit = Math.min(100, Math.max(1, params.limit || 20));
  const skip = (page - 1) * limit;

  const query: Record<string, any> = { isDeleted: false };

  // Category filter
  if (params.category) {
    query.category = params.category;
  }

  // Availability filter
  if (params.available !== undefined) {
    query.available = params.available;
  }

  // Item type filter (Veg, Non-Veg, Beverage)
  if (params.itemType) {
    query.itemType = params.itemType;
  }

  // Price range filter
  if (params.minPrice !== undefined || params.maxPrice !== undefined) {
    query.price = {};
    if (params.minPrice !== undefined) query.price.$gte = params.minPrice;
    if (params.maxPrice !== undefined) query.price.$lte = params.maxPrice;
  }

  // Search by name, SKU, or category name
  if (params.search) {
    const s = params.search.trim();
    // Find matching categories first
    const matchedCategories = await Category.find({
      name: { $regex: s, $options: 'i' },
      isDeleted: false,
    }).select('_id');

    const matchingCatIds = matchedCategories.map((c) => c._id);

    query.$or = [
      { name: { $regex: s, $options: 'i' } },
      { sku: { $regex: s, $options: 'i' } },
      { category: { $in: matchingCatIds } },
    ];
  }

  // Sorting
  let sortField = 'createdAt';
  if (params.sortBy === 'price') sortField = 'price';
  else if (params.sortBy === 'name') sortField = 'name';
  else if (params.sortBy === 'sku') sortField = 'sku';

  const sortDirection = params.sortOrder === 'desc' ? -1 : 1;
  const sortOptions: Record<string, 1 | -1> = { [sortField]: sortDirection };

  const [items, totalItems] = await Promise.all([
    MenuItem.find(query)
      .sort(sortOptions)
      .skip(skip)
      .limit(limit)
      .populate('category', 'name image isActive')
      .populate('createdBy', 'fullName email')
      .populate('updatedBy', 'fullName email')
      .lean(),
    MenuItem.countDocuments(query),
  ]);

  const pagination = buildPaginationMeta(page, limit, totalItems);
  return { items: items as any[], pagination };
}

export async function getMenuItemById(id: string): Promise<any> {
  const menuItem = await MenuItem.findOne({ _id: id, isDeleted: false })
    .populate('category', 'name image description')
    .populate('createdBy', 'fullName email')
    .populate('updatedBy', 'fullName email')
    .lean();

  if (!menuItem) {
    throw AppError.notFound('Menu item does not exist.');
  }

  return menuItem;
}

export async function updateMenuItem(id: string, input: UpdateMenuItemInput, userId?: string) {
  const menuItem = await MenuItem.findOne({ _id: id, isDeleted: false });
  if (!menuItem) {
    throw AppError.notFound('Menu item does not exist.');
  }

  if (input.category) {
    const category = await Category.findOne({ _id: input.category, isDeleted: false });
    if (!category) {
      throw AppError.notFound('Category not found.');
    }
    menuItem.category = category._id;
  }

  if (input.sku && input.sku.trim() !== menuItem.sku) {
    const existingSku = await MenuItem.findOne({
      _id: { $ne: id },
      sku: input.sku.trim(),
      isDeleted: false,
    });
    if (existingSku) {
      throw AppError.conflict('SKU already exists.');
    }
    menuItem.sku = input.sku.trim();
  }

  if (input.price !== undefined) {
    if (input.price <= 0) {
      throw AppError.badRequest('Price must be greater than zero.');
    }
    menuItem.price = input.price;
  }

  if (input.name !== undefined) menuItem.name = input.name.trim();
  if (input.costPrice !== undefined) menuItem.costPrice = input.costPrice;
  if (input.taxPercentage !== undefined) menuItem.taxPercentage = input.taxPercentage;
  if (input.discount !== undefined) menuItem.discount = input.discount;
  if (input.preparationTime !== undefined) menuItem.preparationTime = input.preparationTime;
  if (input.itemType !== undefined) menuItem.itemType = input.itemType;
  if (input.image !== undefined) menuItem.image = input.image.trim();
  if (input.description !== undefined) menuItem.description = input.description.trim();
  if (input.available !== undefined) menuItem.available = input.available;
  if (input.featured !== undefined) menuItem.featured = input.featured;

  menuItem.updatedBy = userId as any;
  await menuItem.save();

  return menuItem.populate('category', 'name image');
}

export async function updateMenuAvailability(
  id: string,
  input: UpdateMenuAvailabilityInput,
  userId?: string,
) {
  const menuItem = await MenuItem.findOne({ _id: id, isDeleted: false });
  if (!menuItem) {
    throw AppError.notFound('Menu item does not exist.');
  }

  menuItem.available = input.available;
  menuItem.updatedBy = userId as any;
  await menuItem.save();

  return menuItem.populate('category', 'name image');
}

export async function deleteMenuItem(id: string, userId?: string) {
  const menuItem = await MenuItem.findOne({ _id: id, isDeleted: false });
  if (!menuItem) {
    throw AppError.notFound('Menu item does not exist.');
  }

  menuItem.isDeleted = true;
  menuItem.deletedAt = new Date();
  menuItem.updatedBy = userId as any;
  await menuItem.save();

  return true;
}
