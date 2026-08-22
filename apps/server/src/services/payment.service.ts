/* eslint-disable @typescript-eslint/no-explicit-any */

import { Types } from 'mongoose';
import { Order, Payment } from '../models/index.js';
import { AppError } from '../errors/app-error.js';
import { generateBillNumber } from '../utils/bill-number.util.js';
import type { ProcessPaymentInput } from '@restaurant-pos/validation';
import { deductStockForOrder } from './inventory.service.js';

export async function processPayment(cashierId: string, input: ProcessPaymentInput) {
  const order = await Order.findById(input.orderId);

  if (!order) {
    throw AppError.notFound('Order not found.');
  }

  if (order.orderStatus === 'cancelled') {
    throw AppError.badRequest('Cannot process payment for a cancelled order.');
  }

  if (order.paymentStatus === 'paid') {
    throw AppError.badRequest('This order has already been paid.');
  }

  const grandTotal = order.grandTotal;
  let amountReceived = 0;
  let changeReturned = 0;

  // Validation logic per payment method
  if (input.paymentMethod === 'cash') {
    amountReceived = input.amountReceived ?? grandTotal;
    if (amountReceived < grandTotal) {
      throw AppError.badRequest(
        `Insufficient amount received. Required: ₹${grandTotal}, Provided: ₹${amountReceived}.`,
      );
    }
    changeReturned = Number((amountReceived - grandTotal).toFixed(2));
  } else if (input.paymentMethod === 'split') {
    const totalSplit = (input.splitBreakdown || []).reduce((acc: number, item: any) => acc + item.amount, 0);
    if (Math.abs(totalSplit - grandTotal) > 0.01) {
      throw AppError.badRequest(
        `Split payment total (₹${totalSplit}) does not match order grand total (₹${grandTotal}).`,
      );
    }
    amountReceived = grandTotal;
    changeReturned = 0;
  } else {
    // UPI or Card
    amountReceived = grandTotal;
    changeReturned = 0;
  }

  const billNumber = await generateBillNumber();

  const payment = await Payment.create({
    order: order._id,
    billNumber,
    amount: grandTotal,
    paymentMethod: input.paymentMethod,
    amountReceived,
    changeReturned,
    splitBreakdown: input.splitBreakdown || [],
    transactionId: input.transactionId || '',
    status: 'paid',
    receivedBy: new Types.ObjectId(cashierId),
    notes: input.notes || '',
  });

  // Update order status to completed (order ready for receipt printing)
  order.paymentStatus = 'paid';
  order.orderStatus = 'completed';
  order.paymentMethod = input.paymentMethod;
  await order.save();

  // Trigger idempotent stock deduction
  try {
    const orderItems = order.items.map((item: any) => ({
      menuItemId: item.menuItem?.toString() || '',
      quantity: item.quantity,
    }));
    await deductStockForOrder(order._id.toString(), order.orderNumber, orderItems, cashierId);
  } catch (err) {
    // Log but don't fail payment if inventory deduction encounters issues
    console.error('[Inventory] Stock deduction failed for order', order.orderNumber, err);
  }

  return payment;
}

export async function getPayments(query: {
  page?: number;
  limit?: number;
  paymentMethod?: string;
  startDate?: string;
  endDate?: string;
}) {
  const page = query.page || 1;
  const limit = query.limit || 20;
  const skip = (page - 1) * limit;

  const filter: Record<string, any> = {};

  if (query.paymentMethod) {
    filter.paymentMethod = query.paymentMethod;
  }

  if (query.startDate || query.endDate) {
    filter.paymentDate = {};
    if (query.startDate) {
      filter.paymentDate.$gte = new Date(query.startDate);
    }
    if (query.endDate) {
      filter.paymentDate.$lte = new Date(query.endDate);
    }
  }

  const [payments, total] = await Promise.all([
    Payment.find(filter)
      .populate('order', 'orderNumber grandTotal customer')
      .populate('receivedBy', 'fullName')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Payment.countDocuments(filter),
  ]);

  return {
    payments,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getPaymentById(id: string) {
  const payment = await Payment.findById(id)
    .populate('order')
    .populate('receivedBy', 'fullName email');

  if (!payment) {
    throw AppError.notFound('Payment transaction not found.');
  }

  return payment;
}

export async function refundPayment(id: string, reason: string) {
  const payment = await Payment.findById(id);

  if (!payment) {
    throw AppError.notFound('Payment record not found.');
  }

  if (payment.status === 'refunded') {
    throw AppError.badRequest('This payment has already been refunded.');
  }

  payment.status = 'refunded';
  if (reason) {
    payment.notes = payment.notes
      ? `${payment.notes} | Refund Reason: ${reason}`
      : `Refund Reason: ${reason}`;
  }
  await payment.save();

  // Update associated Order
  const order = await Order.findById(payment.order);
  if (order) {
    order.paymentStatus = 'refunded';
    await order.save();
  }

  return payment;
}

export async function getDailyPaymentReport(dateStr?: string) {
  const targetDate = dateStr ? new Date(dateStr) : new Date();
  const startOfDay = new Date(targetDate.setHours(0, 0, 0, 0));
  const endOfDay = new Date(targetDate.setHours(23, 59, 59, 999));

  const aggregation = await Payment.aggregate([
    {
      $match: {
        paymentDate: { $gte: startOfDay, $lte: endOfDay },
        status: 'paid',
      },
    },
    {
      $group: {
        _id: '$paymentMethod',
        totalAmount: { $sum: '$amount' },
        count: { $sum: 1 },
      },
    },
  ]);

  const summary = {
    date: startOfDay.toISOString().split('T')[0],
    totalRevenue: aggregation.reduce((acc, curr) => acc + curr.totalAmount, 0),
    byMethod: aggregation,
  };

  return summary;
}
