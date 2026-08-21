import type { Request, Response } from 'express';
import * as orderService from '../services/order.service.js';
import { sendSuccess, sendCreated } from '../utils/api-response.js';
import type { CalculateCartInput, CreateOrderInput, UpdateOrderStatusInput } from '@restaurant-pos/validation';

export async function calculateCart(req: Request<{}, {}, CalculateCartInput>, res: Response) {
  const result = await orderService.calculateCart(req.body);
  return sendSuccess(res, result, 'Cart totals calculated successfully.');
}

export async function createOrder(req: Request<{}, {}, CreateOrderInput>, res: Response) {
  // req.user is guaranteed by authenticate middleware
  const cashierId = req.user!.userId.toString();
  const result = await orderService.createOrder(cashierId, req.body);
  return sendCreated(res, result, 'Order created successfully.');
}

export async function getOrders(req: Request, res: Response) {
  const page = req.query.page ? parseInt(req.query.page as string, 10) : undefined;
  const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : undefined;
  const status = req.query.status as string | undefined;
  const search = req.query.search as string | undefined;

  const result = await orderService.getOrders({ page, limit, status, search });
  return sendSuccess(res, result, 'Orders retrieved successfully.');
}

export async function getKitchenOrders(req: Request, res: Response) {
  const page = req.query.page ? parseInt(req.query.page as string, 10) : undefined;
  const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : undefined;
  const status = req.query.status as string | undefined;
  const search = req.query.search as string | undefined;

  const result = await orderService.getKitchenOrders({ page, limit, status, search });
  return sendSuccess(res, result, 'Kitchen orders retrieved successfully.');
}

export async function getOrderById(req: Request<{ id: string }>, res: Response) {
  const result = await orderService.getOrderById(req.params.id);
  return sendSuccess(res, result, 'Order retrieved successfully.');
}

export async function updateOrderStatus(
  req: Request<{ id: string }, {}, UpdateOrderStatusInput>,
  res: Response
) {
  const result = await orderService.updateOrderStatus(req.params.id, req.body);
  return sendSuccess(res, result, 'Order status updated successfully.');
}

export async function updateKitchenStatus(
  req: Request<{ id: string }, {}, { status: string }>,
  res: Response
) {
  const userInfo = req.user
    ? { userId: req.user.userId.toString(), userFullName: req.user.fullName, userRole: req.user.role }
    : undefined;
  const result = await orderService.updateKitchenStatus(req.params.id, req.body.status, userInfo, req);
  return sendSuccess(res, result, 'Kitchen status updated successfully.');
}

export async function updateFulfillmentStatus(
  req: Request<{ id: string }, {}, { status: string }>,
  res: Response
) {
  const userInfo = req.user
    ? { userId: req.user.userId.toString(), userFullName: req.user.fullName, userRole: req.user.role }
    : undefined;
  const result = await orderService.updateFulfillmentStatus(req.params.id, req.body.status, userInfo, req);
  return sendSuccess(res, result, 'Fulfillment status updated successfully.');
}

export async function cancelOrder(req: Request<{ id: string }>, res: Response) {
  const userInfo = req.user
    ? { userId: req.user.userId.toString(), userFullName: req.user.fullName, userRole: req.user.role }
    : undefined;
  const result = await orderService.cancelOrder(req.params.id, userInfo, req);
  return sendSuccess(res, result, 'Order cancelled successfully.');
}

export async function getInvoice(req: Request<{ id: string }>, res: Response) {
  const result = await orderService.getInvoiceData(req.params.id);
  return sendSuccess(res, result, 'Invoice data retrieved successfully.');
}
