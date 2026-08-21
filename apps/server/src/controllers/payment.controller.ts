import type { Request, Response } from 'express';
import * as paymentService from '../services/payment.service.js';
import { sendSuccess, sendCreated } from '../utils/api-response.js';
import type { ProcessPaymentInput, RefundPaymentInput } from '@restaurant-pos/validation';

export async function processPayment(req: Request<{}, {}, ProcessPaymentInput>, res: Response) {
  const cashierId = req.user!.userId.toString();
  const result = await paymentService.processPayment(cashierId, req.body);
  return sendCreated(res, result, 'Payment processed successfully.');
}

export async function getPayments(req: Request, res: Response) {
  const page = req.query.page ? parseInt(req.query.page as string, 10) : undefined;
  const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : undefined;
  const paymentMethod = req.query.paymentMethod as string | undefined;
  const startDate = req.query.startDate as string | undefined;
  const endDate = req.query.endDate as string | undefined;

  const result = await paymentService.getPayments({ page, limit, paymentMethod, startDate, endDate });
  return sendSuccess(res, result, 'Payments retrieved successfully.');
}

export async function getPaymentById(req: Request<{ id: string }>, res: Response) {
  const result = await paymentService.getPaymentById(req.params.id);
  return sendSuccess(res, result, 'Payment transaction retrieved successfully.');
}

export async function refundPayment(
  req: Request<{ id: string }, {}, RefundPaymentInput>,
  res: Response
) {
  const result = await paymentService.refundPayment(req.params.id, req.body.reason);
  return sendSuccess(res, result, 'Payment refunded successfully.');
}

export async function getDailyReport(req: Request, res: Response) {
  const dateStr = req.query.date as string | undefined;
  const result = await paymentService.getDailyPaymentReport(dateStr);
  return sendSuccess(res, result, 'Daily payment report generated.');
}
