import { Schema, model, type Document, Types } from 'mongoose';

// ─── Controlled Enums ──────────────────────────────────────────────────────────

export const AUDIT_ACTIONS = [
  // Auth
  'LOGIN',
  'LOGOUT',
  'LOGIN_FAILED',
  // Generic CRUD
  'CREATE',
  'UPDATE',
  'DELETE',
  // Order specific
  'CANCEL',
  'KITCHEN_ORDER_ACCEPTED',
  'KITCHEN_ORDER_STARTED',
  'KITCHEN_ORDER_READY',
  'ORDER_SERVED',
  // Payment specific
  'REFUND',
  'VOID',
  // Receipt specific
  'PRINT',
  'REPRINT',
  // Inventory specific
  'STOCK_ADJUSTMENT',
  'PURCHASE_CREATED',
  'PURCHASE_UPDATED',
  // Settings
  'SETTINGS_UPDATED',
] as const;

export const AUDIT_MODULES = [
  'AUTH',
  'USERS',
  'ROLES',
  'MENU',
  'CATEGORY',
  'CUSTOMER',
  'ORDER',
  'PAYMENT',
  'RECEIPT',
  'INVENTORY',
  'SUPPLIER',
  'PURCHASE',
  'RECIPE',
  'SETTINGS',
] as const;

export type AuditAction = (typeof AUDIT_ACTIONS)[number];
export type AuditModule = (typeof AUDIT_MODULES)[number];

// ─── Interface ─────────────────────────────────────────────────────────────────

export interface IAuditLog extends Document {
  userId?: Types.ObjectId;
  userFullName?: string;
  userRole?: string;
  action: AuditAction;
  module: AuditModule;
  entityType?: string;
  entityId?: string;
  description: string;
  metadata?: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
  createdAt: Date;
}

// ─── Schema ────────────────────────────────────────────────────────────────────

const auditLogSchema = new Schema<IAuditLog>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    userFullName: { type: String, trim: true },
    userRole: { type: String, trim: true, lowercase: true },
    action: {
      type: String,
      enum: AUDIT_ACTIONS,
      required: true,
      index: true,
    },
    module: {
      type: String,
      enum: AUDIT_MODULES,
      required: true,
      index: true,
    },
    entityType: { type: String, trim: true, index: true },
    entityId: { type: String, trim: true, index: true },
    description: { type: String, required: true, trim: true, maxlength: 500 },
    metadata: { type: Schema.Types.Mixed },
    ipAddress: { type: String, trim: true },
    userAgent: { type: String, trim: true },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    collection: 'audit_logs',
  },
);

// ─── Indexes ────────────────────────────────────────────────────────────────────
// Compound index for common filtered queries
auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ userId: 1, createdAt: -1 });
auditLogSchema.index({ module: 1, action: 1, createdAt: -1 });
auditLogSchema.index({ entityType: 1, entityId: 1, createdAt: -1 });

export const AuditLog = model<IAuditLog>('AuditLog', auditLogSchema);
