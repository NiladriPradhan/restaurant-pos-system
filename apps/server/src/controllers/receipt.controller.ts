import type { Request, Response } from 'express';
import * as receiptService from '../services/receipt.service.js';
import { sendSuccess } from '../utils/api-response.js';

export async function getReceiptByOrderId(req: Request<{ orderId: string }>, res: Response) {
  const result = await receiptService.getReceiptByOrderId(req.params.orderId);
  return sendSuccess(res, result, 'Receipt data retrieved successfully.');
}

export async function getReceiptByInvoiceNumber(
  req: Request<{ invoiceNumber: string }>,
  res: Response,
) {
  const result = await receiptService.getReceiptByInvoiceNumber(req.params.invoiceNumber);
  return sendSuccess(res, result, 'Invoice receipt retrieved successfully.');
}

export async function printReceipt(req: Request<{ orderId: string }>, res: Response) {
  const userId = req.user!.userId.toString();
  const result = await receiptService.printReceipt(req.params.orderId, userId);
  return sendSuccess(res, result, 'Receipt printed successfully.');
}

export async function reprintReceipt(req: Request<{ orderId: string }>, res: Response) {
  const userId = req.user!.userId.toString();
  const result = await receiptService.reprintReceipt(req.params.orderId, userId);
  return sendSuccess(res, result, 'Receipt reprinted successfully.');
}
