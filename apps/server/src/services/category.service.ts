/* eslint-disable @typescript-eslint/no-explicit-any */

import { Category, MenuItem } from '../models/index.js';
import { AppError } from '../errors/app-error.js';
import { buildPaginationMeta } from '../utils/api-response.js';
import type { PaginationMeta } from '@restaurant-pos/types';
import type {
  CreateCategoryInput,
  UpdateCategoryInput,
  UpdateCategoryStatusInput,
} from '@restaurant-pos/validation';

export interface CategoryQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  isActive?: boolean;
  status?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface CategoryResult {
  _id: any;
  name: string;
  description: string;
  image: string;
  displayOrder: number;
  sortOrder: number;
  isActive: boolean;
  menuCount: number;
  createdBy?: any;
  updatedBy?: any;
  createdAt: any;
  updatedAt: any;
}

export async function createCategory(input: CreateCategoryInput, userId?: string) {
  const existing = await Category.findOne({
    name: { $regex: new RegExp(`^${input.name.trim()}$`, 'i') },
    isDeleted: false,
  });

  if (existing) {
    throw AppError.conflict('Category with this name already exists.');
  }

  const statusActive =
    input.isActive !== undefined
      ? input.isActive
      : input.status !== undefined
        ? input.status === true || input.status === 'ACTIVE' || input.status === 'active'
        : true;

  const displayOrderVal = input.displayOrder ?? input.sortOrder ?? 0;

  const category = await Category.create({
    name: input.name.trim(),
    description: input.description || '',
    image: input.image || '',
    displayOrder: displayOrderVal,
    sortOrder: displayOrderVal,
    isActive: statusActive,
    createdBy: userId || null,
    updatedBy: userId || null,
  });

  return category;
}

export async function getCategories(
  params: CategoryQueryParams = {},
): Promise<{ items: CategoryResult[]; pagination: PaginationMeta }> {
  const page = Math.max(1, params.page || 1);
  const limit = Math.min(100, Math.max(1, params.limit || 20));
  const skip = (page - 1) * limit;

  const query: Record<string, any> = { isDeleted: false };

  if (params.search) {
    query.name = { $regex: params.search, $options: 'i' };
  }

  if (params.isActive !== undefined) {
    query.isActive = params.isActive;
  } else if (params.status) {
    if (params.status === 'active' || params.status === 'ACTIVE') query.isActive = true;
    if (params.status === 'inactive' || params.status === 'INACTIVE') query.isActive = false;
  }

  let sortField = 'displayOrder';
  if (params.sortBy === 'name') sortField = 'name';
  else if (params.sortBy === 'createdAt') sortField = 'createdAt';
  else if (params.sortBy === 'sortOrder') sortField = 'sortOrder';

  const sortDirection = params.sortOrder === 'desc' ? -1 : 1;
  const sortOptions: Record<string, 1 | -1> = { [sortField]: sortDirection };

  const [categories, totalItems] = await Promise.all([
    Category.find(query)
      .sort(sortOptions)
      .skip(skip)
      .limit(limit)
      .populate('createdBy', 'fullName email')
      .populate('updatedBy', 'fullName email')
      .lean(),
    Category.countDocuments(query),
  ]);

  // Aggregate menu item count per category
  const categoryIds = categories.map((c) => c._id);
  const itemCounts = await MenuItem.aggregate([
    { $match: { category: { $in: categoryIds }, isDeleted: false } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
  ]);

  const countMap = new Map<string, number>();
  itemCounts.forEach((ic) => countMap.set(ic._id.toString(), ic.count));

  const items: CategoryResult[] = categories.map((cat) => ({
    _id: cat._id,
    name: cat.name,
    description: cat.description,
    image: cat.image,
    displayOrder: cat.displayOrder,
    sortOrder: cat.sortOrder,
    isActive: cat.isActive,
    menuCount: countMap.get(cat._id.toString()) || 0,
    createdBy: cat.createdBy,
    updatedBy: cat.updatedBy,
    createdAt: cat.createdAt,
    updatedAt: cat.updatedAt,
  }));

  const pagination = buildPaginationMeta(page, limit, totalItems);
  return { items, pagination };
}

export async function getCategoryById(id: string): Promise<CategoryResult> {
  const category = await Category.findOne({ _id: id, isDeleted: false })
    .populate('createdBy', 'fullName email')
    .populate('updatedBy', 'fullName email')
    .lean();

  if (!category) {
    throw AppError.notFound('Category not found.');
  }

  const menuCount = await MenuItem.countDocuments({ category: category._id, isDeleted: false });
  return {
    _id: category._id,
    name: category.name,
    description: category.description,
    image: category.image,
    displayOrder: category.displayOrder,
    sortOrder: category.sortOrder,
    isActive: category.isActive,
    menuCount,
    createdBy: category.createdBy,
    updatedBy: category.updatedBy,
    createdAt: category.createdAt,
    updatedAt: category.updatedAt,
  };
}

export async function updateCategory(id: string, input: UpdateCategoryInput, userId?: string) {
  const category = await Category.findOne({ _id: id, isDeleted: false });
  if (!category) {
    throw AppError.notFound('Category not found.');
  }

  if (input.name && input.name.trim().toLowerCase() !== category.name.toLowerCase()) {
    const existing = await Category.findOne({
      _id: { $ne: id },
      name: { $regex: new RegExp(`^${input.name.trim()}$`, 'i') },
      isDeleted: false,
    });
    if (existing) {
      throw AppError.conflict('Category with this name already exists.');
    }
    category.name = input.name.trim();
  }

  if (input.description !== undefined) category.description = input.description.trim();
  if (input.image !== undefined) category.image = input.image.trim();
  if (input.displayOrder !== undefined || input.sortOrder !== undefined) {
    const orderVal = input.displayOrder ?? input.sortOrder ?? category.displayOrder;
    category.displayOrder = orderVal;
    category.sortOrder = orderVal;
  }
  if (input.isActive !== undefined) {
    category.isActive = input.isActive;
  } else if (input.status !== undefined) {
    category.isActive =
      input.status === true || input.status === 'ACTIVE' || input.status === 'active';
  }

  category.updatedBy = userId as any;
  await category.save();

  return category;
}

export async function updateCategoryStatus(
  id: string,
  input: UpdateCategoryStatusInput,
  userId?: string,
) {
  const category = await Category.findOne({ _id: id, isDeleted: false });
  if (!category) {
    throw AppError.notFound('Category not found.');
  }

  const newStatus =
    input.isActive !== undefined
      ? input.isActive
      : input.status !== undefined
        ? input.status === true || input.status === 'ACTIVE' || input.status === 'active'
        : !category.isActive;

  category.isActive = newStatus;
  category.updatedBy = userId as any;
  await category.save();

  return category;
}

export async function deleteCategory(id: string, userId?: string) {
  const category = await Category.findOne({ _id: id, isDeleted: false });
  if (!category) {
    throw AppError.notFound('Category not found.');
  }

  const menuCount = await MenuItem.countDocuments({ category: id, isDeleted: false });
  if (menuCount > 0) {
    throw AppError.badRequest(
      'Cannot delete category. Category contains menu items. Move or delete menu items first.',
    );
  }

  category.isDeleted = true;
  category.deletedAt = new Date();
  category.updatedBy = userId as any;
  await category.save();

  return true;
}
