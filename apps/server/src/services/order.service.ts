/* eslint-disable @typescript-eslint/no-explicit-any */

import { Types } from 'mongoose';

import { createAuditLog } from './audit-log.service.js';
import { AppError } from '../errors/app-error.js';
import { generateOrderNumber, generateInvoiceNumber } from '../utils/order-number.util.js';
import type {
  CalculateCartInput,
  CreateOrderInput,
  UpdateOrderStatusInput,
} from '@restaurant-pos/validation';
import { Settings } from '../models/settings.model.js';
import { MenuItem } from '../models/menu-item.model.js';
import { IOrderItem, Order } from '../models/order.model.js';
import { Customer } from '../models/customer.model.js';
import { Notification } from '../models/notification.model.js';

// ─── Calculate Cart ───────────────────────────────────────────────────────────

export async function calculateCart(input: CalculateCartInput) {
  const settings = await Settings.findOne();
  const globalTaxEnabled = settings?.tax?.enabled ?? true;
  const defaultTaxRate = globalTaxEnabled
    ? (settings?.tax?.rate ?? settings?.taxPercentage ?? 5)
    : 0;

  const itemIds = input.items.map((i: any) => i.menuItem);
  const menuItems = await MenuItem.find({
    _id: { $in: itemIds },
    isDeleted: false,
  });

  const menuItemMap = new Map(menuItems.map((item) => [item._id.toString(), item]));

  const processedItems: IOrderItem[] = [];
  let rawSubtotal = 0;
  let totalTax = 0;

  for (const itemInput of input.items) {
    const item = menuItemMap.get(itemInput.menuItem);

    if (!item) {
      throw AppError.notFound(`Menu item with ID [${itemInput.menuItem}] not found.`);
    }

    if (!item.available) {
      throw AppError.badRequest(`Menu item "${item.name}" is currently unavailable.`);
    }

    const price = item.price;
    const quantity = itemInput.quantity;
    const itemSubtotal = price * quantity;
    const taxPercentage = item.taxPercentage > 0 ? item.taxPercentage : defaultTaxRate;
    const itemTax = (itemSubtotal * taxPercentage) / 100;

    rawSubtotal += itemSubtotal;
    totalTax += itemTax;

    processedItems.push({
      menuItem: item._id,
      itemName: item.name,
      quantity,
      price,
      taxPercentage,
      tax: Number(itemTax.toFixed(2)),
      discount: 0,
      subtotal: Number(itemSubtotal.toFixed(2)),
      variant: itemInput.variant || '',
      modifiers: itemInput.modifiers || [],
      specialInstructions: itemInput.specialInstructions || '',
    });
  }

  // Calculate discount
  let discountAmount = 0;
  if (input.discount) {
    if (input.discount.type === 'percentage') {
      discountAmount = (rawSubtotal * input.discount.value) / 100;
    } else {
      discountAmount = input.discount.value;
    }
    if (discountAmount > rawSubtotal) {
      discountAmount = rawSubtotal; // Cap discount at subtotal
    }
  }

  // Adjust tax if discount applies
  const taxableSubtotal = rawSubtotal - discountAmount;
  const effectiveTaxRatio = rawSubtotal > 0 ? taxableSubtotal / rawSubtotal : 1;
  const finalTaxAmount = totalTax * effectiveTaxRatio;

  const grandTotal = taxableSubtotal + finalTaxAmount;

  return {
    items: processedItems,
    subtotal: Number(rawSubtotal.toFixed(2)),
    discountAmount: Number(discountAmount.toFixed(2)),
    taxAmount: Number(finalTaxAmount.toFixed(2)),
    grandTotal: Number(grandTotal.toFixed(2)),
  };
}

// ─── Create Order ─────────────────────────────────────────────────────────────

export async function createOrder(cashierId: string, input: CreateOrderInput) {
  let customerDoc = null;
  if (input.customer) {
    customerDoc = await Customer.findOne({ _id: input.customer, isDeleted: false });
    if (!customerDoc) {
      throw AppError.notFound('Customer not found.');
    }
  }

  const calculated = await calculateCart({
    items: input.items,
    discount: input.discount,
  });

  const [orderNumber, invoiceNumber] = await Promise.all([
    generateOrderNumber(),
    generateInvoiceNumber(),
  ]);

  const rawStatus = (input.orderStatus || 'OPEN').toUpperCase();
  const orderStatus = rawStatus === 'PENDING' ? 'OPEN' : rawStatus;
  const paymentMethod = input.paymentMethod || 'cash';
  const paymentStatus = orderStatus === 'COMPLETED' ? 'PAID' : 'UNPAID';
  const kitchenStatus = 'NEW';
  const fulfillmentStatus = 'PENDING';

  const order = await Order.create({
    orderNumber,
    invoiceNumber,
    customer: input.customer ? new Types.ObjectId(input.customer) : null,
    cashier: new Types.ObjectId(cashierId),
    items: calculated.items,
    subtotal: calculated.subtotal,
    discountAmount: calculated.discountAmount,
    taxAmount: calculated.taxAmount,
    grandTotal: calculated.grandTotal,
    paymentStatus,
    orderStatus,
    kitchenStatus,
    fulfillmentStatus,
    paymentMethod,
    notes: input.notes || '',
  });

  // Update Customer aggregate statistics if customer attached
  if (customerDoc) {
    const earnedLoyalty = Math.floor(calculated.grandTotal / 100);
    customerDoc.totalOrders = (customerDoc.totalOrders || 0) + 1;
    customerDoc.totalSpending = (customerDoc.totalSpending || 0) + calculated.grandTotal;
    customerDoc.loyaltyPoints = (customerDoc.loyaltyPoints || 0) + earnedLoyalty;
    customerDoc.lastVisit = new Date();
    await customerDoc.save();
  }

  // Return populated order
  const populatedOrder = await Order.findById(order._id)
    .populate('customer', 'name phone email customerCode customerType')
    .populate('cashier', 'fullName email');

  return populatedOrder;
}

// ─── Get Orders List ──────────────────────────────────────────────────────────

export async function getOrders(query: {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
}) {
  const page = query.page || 1;
  const limit = query.limit || 20;
  const skip = (page - 1) * limit;

  const filter: Record<string, any> = {};

  if (query.status && query.status !== 'all' && query.status !== 'ALL') {
    filter.orderStatus = { $regex: new RegExp(`^${query.status}$`, 'i') };
  }

  if (query.search) {
    filter.$or = [
      { orderNumber: { $regex: query.search, $options: 'i' } },
      { invoiceNumber: { $regex: query.search, $options: 'i' } },
      { 'items.itemName': { $regex: query.search, $options: 'i' } },
    ];
  }

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate('customer', 'name phone customerCode customerType')
      .populate('cashier', 'fullName')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Order.countDocuments(filter),
  ]);

  return {
    orders,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
}

// ─── Get Kitchen Orders ───────────────────────────────────────────────────────

export async function getKitchenOrders(query: {
  status?: string;
  search?: string;
  limit?: number;
  page?: number;
}) {
  const page = query.page || 1;
  const limit = query.limit || 50;
  const skip = (page - 1) * limit;

  const filter: Record<string, any> = {
    orderStatus: { $nin: ['CANCELLED', 'cancelled', 'VOIDED', 'voided'] },
  };

  if (query.status && query.status !== 'all' && query.status !== 'ALL') {
    filter.kitchenStatus = { $regex: new RegExp(`^${query.status}$`, 'i') };
  }

  if (query.search) {
    filter.$or = [
      { orderNumber: { $regex: query.search, $options: 'i' } },
      { invoiceNumber: { $regex: query.search, $options: 'i' } },
      { 'items.itemName': { $regex: query.search, $options: 'i' } },
      { notes: { $regex: query.search, $options: 'i' } },
    ];
  }

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate('customer', 'name phone customerCode customerType')
      .populate('cashier', 'fullName')
      .sort({ createdAt: 1 }) // oldest first for kitchen priority
      .skip(skip)
      .limit(limit),
    Order.countDocuments(filter),
  ]);

  return {
    orders,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
}

// ─── Get Order By ID ──────────────────────────────────────────────────────────

export async function getOrderById(id: string) {
  const order = await Order.findById(id)
    .populate('customer', 'name phone email address customerCode customerType')
    .populate('cashier', 'fullName email');

  if (!order) {
    throw AppError.notFound('Order not found.');
  }

  return order;
}

// ─── Update Order Status ──────────────────────────────────────────────────────

export async function updateOrderStatus(id: string, input: UpdateOrderStatusInput) {
  const order = await Order.findById(id);

  if (!order) {
    throw AppError.notFound('Order not found.');
  }

  const currentStatusUpper = (order.orderStatus || '').toUpperCase();
  if (
    currentStatusUpper === 'COMPLETED' ||
    currentStatusUpper === 'CANCELLED' ||
    currentStatusUpper === 'VOIDED'
  ) {
    throw AppError.badRequest('Cannot update a completed, cancelled or voided order.');
  }

  const newStatusUpper = input.status.toUpperCase();
  order.orderStatus = newStatusUpper as any;

  if (newStatusUpper === 'COMPLETED') {
    order.paymentStatus = 'PAID' as any;
    order.fulfillmentStatus = 'COMPLETED' as any;
  }
  await order.save();

  return order;
}

// ─── Update Kitchen Status ────────────────────────────────────────────────────

export async function updateKitchenStatus(
  id: string,
  newStatus: string,
  userInfo?: { userId?: string; userFullName?: string; userRole?: string },
  req?: any,
) {
  const order = await Order.findById(id);

  if (!order) {
    throw AppError.notFound('Order not found.');
  }

  const orderStatusUpper = (order.orderStatus || '').toUpperCase();
  if (orderStatusUpper === 'CANCELLED' || orderStatusUpper === 'VOIDED') {
    throw AppError.badRequest('Cannot update kitchen status of a cancelled or voided order.');
  }

  const targetStatus = newStatus.toUpperCase();
  const currentKitchenStatus = (order.kitchenStatus || 'NEW').toUpperCase();

  if (currentKitchenStatus !== targetStatus) {
    const validNextMap: Record<string, string[]> = {
      NEW: ['ACCEPTED'],
      ACCEPTED: ['PREPARING'],
      PREPARING: ['READY'],
      READY: [],
    };

    const allowed = validNextMap[currentKitchenStatus] || [];
    if (!allowed.includes(targetStatus)) {
      throw AppError.badRequest(
        `Invalid kitchen status transition from ${currentKitchenStatus} to ${targetStatus}.`,
      );
    }

    order.kitchenStatus = targetStatus as any;
    await order.save();

    let auditAction: any = 'KITCHEN_ORDER_ACCEPTED';
    if (targetStatus === 'PREPARING') auditAction = 'KITCHEN_ORDER_STARTED';
    if (targetStatus === 'READY') auditAction = 'KITCHEN_ORDER_READY';

    await createAuditLog({
      userId: userInfo?.userId,
      userFullName: userInfo?.userFullName,
      userRole: userInfo?.userRole,
      action: auditAction,
      module: 'ORDER',
      entityType: 'Order',
      entityId: order._id.toString(),
      description: `Kitchen order ${order.orderNumber} status updated to ${targetStatus}`,
      metadata: {
        orderNumber: order.orderNumber,
        previousStatus: currentKitchenStatus,
        newStatus: targetStatus,
      },
      request: req,
    });

    if (targetStatus === 'READY' && order.cashier) {
      try {
        await Notification.create({
          userId: order.cashier,
          type: 'ORDER_READY',
          priority: 'HIGH',
          title: 'Order Ready',
          message: `Order #${order.orderNumber} is ready for service.`,
          module: 'ORDER',
          entityType: 'Order',
          entityId: order._id.toString(),
          metadata: { orderNumber: order.orderNumber },
        });
      } catch {
        // notification creation should not block flow
      }
    }
  }

  const updatedOrder = await Order.findById(order._id)
    .populate('customer', 'name phone email customerCode customerType')
    .populate('cashier', 'fullName email');

  return updatedOrder;
}

// ─── Update Fulfillment Status ────────────────────────────────────────────────

export async function updateFulfillmentStatus(
  id: string,
  newStatus: string,
  userInfo?: { userId?: string; userFullName?: string; userRole?: string },
  req?: any,
) {
  const order = await Order.findById(id);

  if (!order) {
    throw AppError.notFound('Order not found.');
  }

  const targetStatus = newStatus.toUpperCase();
  const currentStatus = (order.fulfillmentStatus || 'PENDING').toUpperCase();

  if (currentStatus !== targetStatus) {
    order.fulfillmentStatus = targetStatus as any;

    if (targetStatus === 'SERVED') {
      await createAuditLog({
        userId: userInfo?.userId,
        userFullName: userInfo?.userFullName,
        userRole: userInfo?.userRole,
        action: 'ORDER_SERVED',
        module: 'ORDER',
        entityType: 'Order',
        entityId: order._id.toString(),
        description: `Order ${order.orderNumber} marked as SERVED`,
        metadata: {
          orderNumber: order.orderNumber,
          previousStatus: currentStatus,
          newStatus: targetStatus,
        },
        request: req,
      });

      const payStatusUpper = (order.paymentStatus || '').toUpperCase();
      if (payStatusUpper === 'PAID') {
        order.orderStatus = 'COMPLETED' as any;
        order.fulfillmentStatus = 'COMPLETED' as any;
      }
    }

    await order.save();
  }

  const updatedOrder = await Order.findById(order._id)
    .populate('customer', 'name phone email customerCode customerType')
    .populate('cashier', 'fullName email');

  return updatedOrder;
}

// ─── Cancel Order ─────────────────────────────────────────────────────────────

export async function cancelOrder(id: string, userInfo?: any, req?: any) {
  const order = await Order.findById(id);

  if (!order) {
    throw AppError.notFound('Order not found.');
  }

  const currentStatusUpper = (order.orderStatus || '').toUpperCase();
  if (currentStatusUpper === 'COMPLETED') {
    throw AppError.badRequest('Completed orders cannot be cancelled.');
  }

  order.orderStatus = 'CANCELLED' as any;
  order.paymentStatus = 'REFUNDED' as any;
  await order.save();

  if (userInfo) {
    await createAuditLog({
      userId: userInfo?.userId,
      userFullName: userInfo?.userFullName,
      userRole: userInfo?.userRole,
      action: 'CANCEL',
      module: 'ORDER',
      entityType: 'Order',
      entityId: order._id.toString(),
      description: `Order ${order.orderNumber} was cancelled`,
      metadata: { orderNumber: order.orderNumber },
      request: req,
    });
  }

  if (order.cashier) {
    try {
      await Notification.create({
        userId: order.cashier,
        type: 'ORDER_CANCELLED',
        priority: 'HIGH',
        title: 'Order Cancelled',
        message: `Order #${order.orderNumber} has been cancelled.`,
        module: 'ORDER',
        entityType: 'Order',
        entityId: order._id.toString(),
      });
    } catch {
      // safe ignore
    }
  }

  return order;
}

// ─── Get Invoice Data ─────────────────────────────────────────────────────────

export async function getInvoiceData(id: string) {
  const order = await getOrderById(id);
  let restaurantSettings = await Settings.findOne();

  if (!restaurantSettings) {
    restaurantSettings = new Settings({
      restaurantName: 'Restaurant POS',
    });
  }

  return {
    restaurant: restaurantSettings,
    order,
  };
}
