import { Schema, model, type Document, type Types } from 'mongoose';

export type OrderStatus = 'OPEN' | 'COMPLETED' | 'CANCELLED' | 'VOIDED' | 'open' | 'completed' | 'cancelled' | 'voided' | 'pending';
export type KitchenStatus = 'NEW' | 'ACCEPTED' | 'PREPARING' | 'READY' | 'new' | 'accepted' | 'preparing' | 'ready';
export type PaymentStatus = 'UNPAID' | 'PARTIAL' | 'PAID' | 'REFUNDED' | 'VOIDED' | 'unpaid' | 'partial' | 'paid' | 'refunded' | 'voided' | 'pending';
export type FulfillmentStatus = 'PENDING' | 'SERVED' | 'COMPLETED' | 'pending' | 'served' | 'completed';
export type OrderPaymentMethod = 'cash' | 'upi' | 'card' | 'split' | 'pending';

export interface IOrderItem {
  menuItem: Types.ObjectId;
  itemName: string;
  quantity: number;
  price: number;
  taxPercentage: number;
  tax: number;
  discount: number;
  subtotal: number;
  variant?: string;
  modifiers?: string[];
  specialInstructions?: string;
}

export interface IOrder extends Document {
  _id: Types.ObjectId;
  orderNumber: string;
  invoiceNumber: string;
  customer: Types.ObjectId | null;
  cashier: Types.ObjectId;
  items: IOrderItem[];
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  grandTotal: number;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  kitchenStatus: KitchenStatus;
  fulfillmentStatus: FulfillmentStatus;
  paymentMethod: OrderPaymentMethod | null;
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

const orderItemSchema = new Schema<IOrderItem>(
  {
    menuItem: {
      type: Schema.Types.ObjectId,
      ref: 'MenuItem',
      required: [true, 'Menu item reference is required.'],
    },
    itemName: {
      type: String,
      required: [true, 'Item name is required.'],
      trim: true,
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required.'],
      min: [1, 'Quantity must be at least 1.'],
    },
    price: {
      type: Number,
      required: [true, 'Price is required.'],
      min: [0, 'Price cannot be negative.'],
    },
    taxPercentage: {
      type: Number,
      default: 0,
      min: [0, 'Tax percentage cannot be negative.'],
    },
    tax: {
      type: Number,
      default: 0,
      min: [0, 'Tax cannot be negative.'],
    },
    discount: {
      type: Number,
      default: 0,
      min: [0, 'Discount cannot be negative.'],
    },
    subtotal: {
      type: Number,
      required: [true, 'Subtotal is required.'],
      min: [0, 'Subtotal cannot be negative.'],
    },
    variant: {
      type: String,
      trim: true,
      default: '',
    },
    modifiers: {
      type: [String],
      default: [],
    },
    specialInstructions: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { _id: false },
);

const orderSchema = new Schema<IOrder>(
  {
    orderNumber: {
      type: String,
      required: [true, 'Order number is required.'],
      unique: true,
      trim: true,
    },
    invoiceNumber: {
      type: String,
      required: [true, 'Invoice number is required.'],
      unique: true,
      trim: true,
    },
    customer: {
      type: Schema.Types.ObjectId,
      ref: 'Customer',
      default: null,
    },
    cashier: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Cashier is required.'],
    },
    items: {
      type: [orderItemSchema],
      validate: {
        validator: (items: IOrderItem[]) => items.length > 0,
        message: 'Order must contain at least one item.',
      },
    },
    subtotal: {
      type: Number,
      required: [true, 'Subtotal is required.'],
      min: [0, 'Subtotal cannot be negative.'],
    },
    taxAmount: {
      type: Number,
      default: 0,
      min: [0, 'Tax amount cannot be negative.'],
    },
    discountAmount: {
      type: Number,
      default: 0,
      min: [0, 'Discount amount cannot be negative.'],
    },
    grandTotal: {
      type: Number,
      required: [true, 'Grand total is required.'],
      min: [0, 'Grand total cannot be negative.'],
    },
    paymentStatus: {
      type: String,
      enum: {
        values: ['UNPAID', 'PARTIAL', 'PAID', 'REFUNDED', 'VOIDED', 'unpaid', 'partial', 'paid', 'refunded', 'voided', 'pending'],
        message: '{VALUE} is not a valid payment status.',
      },
      default: 'UNPAID',
    },
    orderStatus: {
      type: String,
      enum: {
        values: ['OPEN', 'COMPLETED', 'CANCELLED', 'VOIDED', 'open', 'completed', 'cancelled', 'voided', 'pending', 'preparing', 'ready', 'served'],
        message: '{VALUE} is not a valid order status.',
      },
      default: 'OPEN',
    },
    kitchenStatus: {
      type: String,
      enum: {
        values: ['NEW', 'ACCEPTED', 'PREPARING', 'READY', 'new', 'accepted', 'preparing', 'ready'],
        message: '{VALUE} is not a valid kitchen status.',
      },
      default: 'NEW',
    },
    fulfillmentStatus: {
      type: String,
      enum: {
        values: ['PENDING', 'SERVED', 'COMPLETED', 'pending', 'served', 'completed'],
        message: '{VALUE} is not a valid fulfillment status.',
      },
      default: 'PENDING',
    },
    paymentMethod: {
      type: String,
      enum: {
        values: ['cash', 'upi', 'card', 'split', 'pending'],
        message: '{VALUE} is not a valid payment method.',
      },
      default: 'cash',
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
    collection: 'orders',
  },
);

orderSchema.index({ customer: 1 });
orderSchema.index({ cashier: 1 });
orderSchema.index({ orderStatus: 1 });
orderSchema.index({ kitchenStatus: 1 });
orderSchema.index({ fulfillmentStatus: 1 });
orderSchema.index({ paymentStatus: 1 });
orderSchema.index({ createdAt: -1 });
orderSchema.index({ createdAt: -1, orderStatus: 1, paymentStatus: 1 });
orderSchema.index({ createdAt: -1, kitchenStatus: 1 });
orderSchema.index({ createdAt: -1, paymentStatus: 1 });
orderSchema.index({ 'items.menuItem': 1 });

export const Order = model<IOrder>('Order', orderSchema);

