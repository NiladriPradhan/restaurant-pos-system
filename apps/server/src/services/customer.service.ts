/* eslint-disable @typescript-eslint/no-explicit-any */

import { Customer, Order } from '../models/index.js';
import { AppError } from '../errors/app-error.js';
import { buildPaginationMeta } from '../utils/api-response.js';
import type { CreateCustomerInput, UpdateCustomerInput } from '@restaurant-pos/validation';

export interface CustomerQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  customerType?: string;
  status?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export async function generateCustomerCode(): Promise<string> {
  const count = await Customer.countDocuments({});
  const nextNum = count + 1;
  const padded = String(nextNum).padStart(5, '0');
  return `CUS${padded}`;
}

export async function createCustomer(input: CreateCustomerInput, userId?: string) {
  const phone = input.phone ? input.phone.trim() : '';

  // Check unique phone for non-empty phone numbers
  if (phone) {
    const existing = await Customer.findOne({ phone, isDeleted: false });
    if (existing) {
      throw AppError.conflict('A customer with this phone number already exists.');
    }
  }

  const customerCode = await generateCustomerCode();

  const customer = await Customer.create({
    customerCode,
    customerType: input.customerType || 'Registered',
    name: input.name.trim(),
    phone: phone || '',
    email: input.email ? input.email.trim().toLowerCase() : '',
    gender: input.gender || '',
    dateOfBirth: input.dateOfBirth ? new Date(input.dateOfBirth) : null,
    address: input.address ? input.address.trim() : '',
    status: input.status || 'Active',
    loyaltyPoints: input.loyaltyPoints ?? 0,
    notes: input.notes ? input.notes.trim() : '',
    createdBy: userId || null,
    updatedBy: userId || null,
  });

  return getCustomerById(customer._id.toString());
}

export async function getCustomers(query: CustomerQueryParams = {}) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 20));
  const skip = (page - 1) * limit;

  const filter: Record<string, any> = { isDeleted: false };

  if (query.search) {
    const searchRegex = new RegExp(query.search.trim(), 'i');
    filter.$or = [
      { name: searchRegex },
      { phone: searchRegex },
      { customerCode: searchRegex },
      { email: searchRegex },
    ];
  }

  if (query.customerType && query.customerType !== 'all') {
    filter.customerType = { $regex: new RegExp(`^${query.customerType.trim()}$`, 'i') };
  }

  if (query.status && query.status !== 'all') {
    filter.status = { $regex: new RegExp(`^${query.status.trim()}$`, 'i') };
  }

  let sortField = 'createdAt';
  if (query.sortBy === 'name') sortField = 'name';
  else if (query.sortBy === 'totalSpending' || query.sortBy === 'totalSpent')
    sortField = 'totalSpending';
  else if (query.sortBy === 'totalOrders') sortField = 'totalOrders';
  else if (query.sortBy === 'loyaltyPoints') sortField = 'loyaltyPoints';
  else if (query.sortBy === 'customerCode') sortField = 'customerCode';

  const sortDirection = query.sortOrder === 'asc' ? 1 : -1;
  const sortOptions: Record<string, 1 | -1> = { [sortField]: sortDirection };

  const [customers, totalItems] = await Promise.all([
    Customer.find(filter)
      .populate('createdBy', 'fullName email')
      .populate('updatedBy', 'fullName email')
      .sort(sortOptions)
      .skip(skip)
      .limit(limit)
      .lean(),
    Customer.countDocuments(filter),
  ]);

  const pagination = buildPaginationMeta(page, limit, totalItems);

  return {
    items: customers.map((c) => sanitizeCustomer(c)),
    pagination,
  };
}

export async function searchCustomers(keyword: string) {
  if (!keyword || !keyword.trim()) {
    return [];
  }

  const searchRegex = new RegExp(keyword.trim(), 'i');
  const filter = {
    isDeleted: false,
    $or: [{ name: searchRegex }, { phone: searchRegex }, { customerCode: searchRegex }],
  };

  const customers = await Customer.find(filter).sort({ name: 1 }).limit(20).lean();
  return customers.map((c) => sanitizeCustomer(c));
}

export async function getCustomerById(id: string) {
  const customer = await Customer.findOne({ _id: id, isDeleted: false })
    .populate('createdBy', 'fullName email')
    .populate('updatedBy', 'fullName email')
    .lean();

  if (!customer) {
    throw AppError.notFound('Customer not found.');
  }

  return sanitizeCustomer(customer);
}

export async function getCustomerOrders(
  customerId: string,
  query: { page?: number; limit?: number } = {},
) {
  await getCustomerById(customerId);

  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(query.limit) || 10));
  const skip = (page - 1) * limit;

  const [orders, totalItems] = await Promise.all([
    Order.find({ customer: customerId, isDeleted: false })
      .populate('cashier', 'fullName email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Order.countDocuments({ customer: customerId, isDeleted: false }),
  ]);

  const pagination = buildPaginationMeta(page, limit, totalItems);
  return { items: orders, pagination };
}

export async function updateCustomer(id: string, input: UpdateCustomerInput, userId?: string) {
  const customer = await Customer.findOne({ _id: id, isDeleted: false });
  if (!customer) {
    throw AppError.notFound('Customer not found.');
  }

  if (input.phone && input.phone.trim() !== customer.phone) {
    const existing = await Customer.findOne({
      phone: input.phone.trim(),
      _id: { $ne: id },
      isDeleted: false,
    });
    if (existing) {
      throw AppError.conflict('A customer with this phone number already exists.');
    }
    customer.phone = input.phone.trim();
  }

  if (input.name) customer.name = input.name.trim();
  if (input.email !== undefined)
    customer.email = input.email ? input.email.trim().toLowerCase() : '';
  if (input.gender !== undefined) customer.gender = input.gender || '';
  if (input.dateOfBirth !== undefined)
    customer.dateOfBirth = input.dateOfBirth ? new Date(input.dateOfBirth) : null;
  if (input.address !== undefined) customer.address = input.address ? input.address.trim() : '';
  if (input.customerType) customer.customerType = input.customerType;
  if (input.status) customer.status = input.status;
  if (input.loyaltyPoints !== undefined) customer.loyaltyPoints = input.loyaltyPoints;
  if (input.notes !== undefined) customer.notes = input.notes ? input.notes.trim() : '';

  if (userId) {
    customer.updatedBy = userId as any;
  }

  await customer.save();
  return getCustomerById(id);
}

export async function deleteCustomer(id: string, userId?: string) {
  const customer = await Customer.findOne({ _id: id, isDeleted: false });
  if (!customer) {
    throw AppError.notFound('Customer not found.');
  }

  customer.isDeleted = true;
  customer.deletedAt = new Date();
  if (userId) {
    customer.updatedBy = userId as any;
  }

  await customer.save();
  return true;
}

function sanitizeCustomer(c: any) {
  return {
    _id: c._id.toString(),
    id: c._id.toString(),
    customerCode: c.customerCode || `CUS-${c._id.toString().substring(18)}`,
    name: c.name,
    phone: c.phone || '',
    email: c.email || '',
    gender: c.gender || '',
    dateOfBirth: c.dateOfBirth ? new Date(c.dateOfBirth).toISOString() : null,
    address: c.address || '',
    customerType: c.customerType || 'Registered',
    status: c.status || 'Active',
    loyaltyPoints: c.loyaltyPoints || 0,
    totalOrders: c.totalOrders || 0,
    totalSpending: c.totalSpending || c.totalSpent || 0,
    totalSpent: c.totalSpending || c.totalSpent || 0,
    lastVisit: c.lastVisit ? new Date(c.lastVisit).toISOString() : null,
    notes: c.notes || '',
    createdBy: c.createdBy
      ? {
          id: c.createdBy._id?.toString(),
          fullName: c.createdBy.fullName,
          email: c.createdBy.email,
        }
      : null,
    updatedBy: c.updatedBy
      ? {
          id: c.updatedBy._id?.toString(),
          fullName: c.updatedBy.fullName,
          email: c.updatedBy.email,
        }
      : null,
    createdAt: c.createdAt,
    updatedAt: c.updatedAt,
  };
}
