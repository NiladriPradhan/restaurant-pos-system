import { Types } from 'mongoose';
import { Order, Payment, Settings, PrintLog } from '../models/index.js';
import { AppError } from '../errors/app-error.js';

export interface ReceiptItemDto {
  name: string;
  quantity: number;
  price: number;
  subtotal: number;
}

export interface ReceiptRestaurantDto {
  name: string;
  logoUrl?: string;
  address?: string;
  phone?: string;
  gstNumber?: string;
  footerMessage?: string;
  website?: string;
}

export interface ReceiptDataDto {
  orderId: string;
  orderNumber: string;
  invoiceNumber: string;
  date: string;
  time: string;
  dateTime: string;
  cashierName: string;
  customerName?: string;
  customerPhone?: string;
  restaurant: ReceiptRestaurantDto;
  items: ReceiptItemDto[];
  subtotal: number;
  tax: number;
  discount: number;
  grandTotal: number;
  paymentMethod: string;
  amountReceived?: number;
  change?: number;
  isReprint: boolean;
  printCount: number;
}

function formatPaymentMethod(method: string): string {
  const labels: Record<string, string> = {
    cash: 'Cash',
    upi: 'UPI',
    card: 'Card',
    split: 'Split',
    pending: 'Pending',
  };
  return labels[method.toLowerCase()] || method;
}

function formatDateTime(date: Date, timezone = 'Asia/Kolkata') {
  const dateFormatter = new Intl.DateTimeFormat('en-IN', {
    timeZone: timezone,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
  const timeFormatter = new Intl.DateTimeFormat('en-IN', {
    timeZone: timezone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  const dateTimeFormatter = new Intl.DateTimeFormat('en-IN', {
    timeZone: timezone,
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  return {
    date: dateFormatter.format(date),
    time: timeFormatter.format(date),
    dateTime: dateTimeFormatter.format(date),
  };
}

async function loadOrderForReceipt(orderId: string) {
  const order = await Order.findById(orderId)
    .populate('customer', 'name phone')
    .populate('cashier', 'fullName');

  if (!order) {
    throw AppError.notFound('Order not found.');
  }

  if (order.orderStatus === 'cancelled') {
    throw AppError.badRequest('Cannot print receipt for a cancelled order.');
  }

  return order;
}

async function loadOrderByInvoiceNumber(invoiceNumber: string) {
  const order = await Order.findOne({ invoiceNumber })
    .populate('customer', 'name phone')
    .populate('cashier', 'fullName');

  if (!order) {
    throw AppError.notFound('Invoice not found.');
  }

  if (order.orderStatus === 'cancelled') {
    throw AppError.badRequest('Cannot print receipt for a cancelled order.');
  }

  return order;
}

async function loadPaymentForOrder(orderId: Types.ObjectId) {
  const payment = await Payment.findOne({ order: orderId, status: 'paid' }).sort({ paymentDate: -1 });

  if (!payment) {
    throw AppError.badRequest('Payment not found. Receipt can only be generated for paid orders.');
  }

  return payment;
}

async function buildReceiptData(
  order: Awaited<ReturnType<typeof loadOrderForReceipt>>,
  payment: Awaited<ReturnType<typeof loadPaymentForOrder>>,
  isReprint: boolean,
  printCount: number,
): Promise<ReceiptDataDto> {
  let settings = await Settings.findOne();

  if (!settings) {
    settings = new Settings({ restaurantName: 'Restaurant POS' });
  }

  const restaurantName = settings.restaurant?.name || settings.restaurantName || 'Food Corner Restaurant';
  const logoUrl = settings.receipt?.showLogo === false ? undefined : (settings.restaurant?.logo || settings.logo || undefined);
  const address = settings.receipt?.showAddress === false ? undefined : (settings.restaurant?.address || settings.address || undefined);
  const phone = settings.receipt?.showPhone === false ? undefined : (settings.restaurant?.phone || settings.phone || undefined);
  const gstNumber = settings.receipt?.showGstNumber === false ? undefined : (settings.restaurant?.gstNumber || settings.gstNumber || undefined);
  const footerMessage = settings.receipt?.footerMessage || settings.receiptFooter || 'Thank you for visiting!';
  const website = settings.restaurant?.website || settings.email || undefined;
  const timezone = settings.regional?.timezone || settings.timezone || 'Asia/Kolkata';

  const paidAt = payment.paymentDate || order.updatedAt || order.createdAt;
  const { date, time, dateTime } = formatDateTime(paidAt, timezone);

  const customer = order.customer as { name?: string; phone?: string } | null;
  const cashier = order.cashier as { fullName?: string } | null;

  return {
    orderId: order._id.toString(),
    orderNumber: order.orderNumber,
    invoiceNumber: order.invoiceNumber,
    date,
    time,
    dateTime,
    cashierName: cashier?.fullName || 'Staff',
    customerName: customer?.name,
    customerPhone: customer?.phone,
    restaurant: {
      name: settings.receipt?.showRestaurantName === false ? '' : restaurantName,
      logoUrl,
      address,
      phone,
      gstNumber,
      footerMessage,
      website,
    },
    items: order.items.map((item) => ({
      name: item.itemName,
      quantity: item.quantity,
      price: item.price,
      subtotal: item.subtotal,
    })),
    subtotal: order.subtotal,
    tax: order.taxAmount,
    discount: order.discountAmount,
    grandTotal: order.grandTotal,
    paymentMethod: formatPaymentMethod(payment.paymentMethod || order.paymentMethod || 'cash'),
    amountReceived: payment.amountReceived > 0 ? payment.amountReceived : payment.amount,
    change: payment.changeReturned > 0 ? payment.changeReturned : undefined,
    isReprint,
    printCount,
  };
}

async function getPrintCount(orderId: Types.ObjectId): Promise<number> {
  return PrintLog.countDocuments({ order: orderId });
}

export async function getReceiptByOrderId(orderId: string): Promise<ReceiptDataDto> {
  const order = await loadOrderForReceipt(orderId);
  const payment = await loadPaymentForOrder(order._id);
  const printCount = await getPrintCount(order._id);

  return buildReceiptData(order, payment, printCount > 0, printCount);
}

export async function getReceiptByInvoiceNumber(invoiceNumber: string): Promise<ReceiptDataDto> {
  const order = await loadOrderByInvoiceNumber(invoiceNumber);
  const payment = await loadPaymentForOrder(order._id);
  const printCount = await getPrintCount(order._id);

  return buildReceiptData(order, payment, printCount > 0, printCount);
}

export async function printReceipt(orderId: string, userId: string): Promise<ReceiptDataDto> {
  const order = await loadOrderForReceipt(orderId);
  const payment = await loadPaymentForOrder(order._id);

  await PrintLog.create({
    order: order._id,
    action: 'print',
    printedBy: new Types.ObjectId(userId),
  });

  const printCount = await getPrintCount(order._id);

  return buildReceiptData(order, payment, false, printCount);
}

export async function reprintReceipt(orderId: string, userId: string): Promise<ReceiptDataDto> {
  const order = await loadOrderForReceipt(orderId);
  const payment = await loadPaymentForOrder(order._id);

  await PrintLog.create({
    order: order._id,
    action: 'reprint',
    printedBy: new Types.ObjectId(userId),
  });

  const printCount = await getPrintCount(order._id);

  return buildReceiptData(order, payment, true, printCount);
}
