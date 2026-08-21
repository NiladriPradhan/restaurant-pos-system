import { Schema, model, type Document, Types } from 'mongoose';

// ─── Controlled Enums ────────────────────────────────────────────────────────
export const NOTIFICATION_TYPES = [
  // Inventory
  'LOW_STOCK',
  'OUT_OF_STOCK',
  'STOCK_ADJUSTED',
  // Orders
  'NEW_ORDER',
  'ORDER_CANCELLED',
  'ORDER_READY',
  // Payments
  'PAYMENT_FAILED',
  'PAYMENT_REFUNDED',
  // Purchases
  'PURCHASE_CREATED',
  // System / Security
  'SYSTEM',
  'SECURITY',
] as const;

export const NOTIFICATION_PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] as const;

export type NotificationType = (typeof NOTIFICATION_TYPES)[number];
export type NotificationPriority = (typeof NOTIFICATION_PRIORITIES)[number];

// ─── Interface ────────────────────────────────────────────────────────────────
export interface INotification extends Document {
  userId: Types.ObjectId; // owner of the notification
  type: NotificationType;
  priority: NotificationPriority;
  title: string;
  message: string;
  module?: string; // optional module name e.g., 'INVENTORY', 'ORDERS'
  entityType?: string; // e.g., 'InventoryItem', 'Order'
  entityId?: string; // reference id as string
  metadata?: Record<string, unknown>;
  isRead: boolean;
  readAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// ─── Schema ───────────────────────────────────────────────────────────────────
const notificationSchema = new Schema<INotification>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: { type: String, enum: NOTIFICATION_TYPES, required: true, index: true },
    priority: { type: String, enum: NOTIFICATION_PRIORITIES, required: true, index: true },
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    module: { type: String, trim: true, index: true },
    entityType: { type: String, trim: true, index: true },
    entityId: { type: String, trim: true, index: true },
    metadata: { type: Schema.Types.Mixed },
    isRead: { type: Boolean, default: false, index: true },
    readAt: { type: Date },
  },
  {
    timestamps: true,
    collection: 'notifications',
  },
);

// Compound indexes for common queries
notificationSchema.index({ userId: 1, isRead: 1, createdAt: -1 });
notificationSchema.index({ userId: 1, type: 1, createdAt: -1 });
notificationSchema.index({ userId: 1, priority: 1, createdAt: -1 });

export const Notification = model<INotification>('Notification', notificationSchema);
