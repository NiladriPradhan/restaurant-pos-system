import type { Request, Response } from 'express';
import * as customerService from '../services/customer.service.js';
import { sendCreated, sendPaginated, sendSuccess } from '../utils/api-response.js';
import type { CreateCustomerInput, UpdateCustomerInput } from '@restaurant-pos/validation';

export async function createCustomer(req: Request<{}, {}, CreateCustomerInput>, res: Response) {
  const userId = req.user?.userId?.toString();
  const customer = await customerService.createCustomer(req.body, userId);
  return sendCreated(res, customer, 'Customer created successfully.');
}

export async function getCustomers(req: Request, res: Response) {
  const page = req.query.page ? Number(req.query.page) : undefined;
  const limit = req.query.limit ? Number(req.query.limit) : undefined;
  const search = req.query.search ? String(req.query.search) : undefined;
  const customerType = req.query.customerType ? String(req.query.customerType) : undefined;
  const status = req.query.status ? String(req.query.status) : undefined;
  const sortBy = req.query.sortBy ? String(req.query.sortBy) : undefined;
  const sortOrder = req.query.sortOrder === 'asc' ? 'asc' : 'desc';

  const result = await customerService.getCustomers({
    page,
    limit,
    search,
    customerType,
    status,
    sortBy,
    sortOrder,
  });

  return sendPaginated(res, result.items, result.pagination, 'Customers retrieved successfully.');
}

export async function searchCustomers(req: Request, res: Response) {
  const keyword = String(req.query.keyword || req.query.q || req.query.search || '');
  const customers = await customerService.searchCustomers(keyword);
  return sendSuccess(res, customers, 'Customer search results retrieved.');
}

export async function getCustomerById(req: Request<{ id: string }>, res: Response) {
  const customer = await customerService.getCustomerById(req.params.id);
  return sendSuccess(res, customer, 'Customer retrieved successfully.');
}

export async function getCustomerOrders(req: Request<{ id: string }>, res: Response) {
  const page = req.query.page ? Number(req.query.page) : undefined;
  const limit = req.query.limit ? Number(req.query.limit) : undefined;
  const result = await customerService.getCustomerOrders(req.params.id, { page, limit });
  return sendPaginated(res, result.items, result.pagination, 'Customer orders retrieved successfully.');
}

export async function updateCustomer(req: Request<{ id: string }, {}, UpdateCustomerInput>, res: Response) {
  const userId = req.user?.userId?.toString();
  const customer = await customerService.updateCustomer(req.params.id, req.body, userId);
  return sendSuccess(res, customer, 'Customer updated successfully.');
}

export async function deleteCustomer(req: Request<{ id: string }>, res: Response) {
  const userId = req.user?.userId?.toString();
  await customerService.deleteCustomer(req.params.id, userId);
  return sendSuccess(res, null, 'Customer deleted successfully.');
}
