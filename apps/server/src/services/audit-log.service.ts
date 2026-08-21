import type { Request } from 'express';
import { Types } from 'mongoose';
import { AuditLog, type AuditAction, type AuditModule } from '../models/audit-log.model.js';
import { buildPaginationMeta } from '../utils/api-response.js';

// ─── Types ─────────────────────────────────────────────────────────────────────

export interface CreateAuditLogInput {
  userId?: string | Types.ObjectId;
  userFullName?: string;
  userRole?: string;
  action: AuditAction;
  module: AuditModule;
  entityType?: string;
  entityId?: string;
  description: string;
  metadata?: Record<string, unknown>;
  /** Pass the Express request to auto-extract IP and User-Agent */
  request?: Request;
}

export interface AuditLogQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  userId?: string;
  role?: string;
  module?: string;
  action?: string;
  startDate?: string;
  endDate?: string;
  sort?: 'asc' | 'desc';
}

// ─── Create ────────────────────────────────────────────────────────────────────

/**
 * Creates a single audit log record.
 * This function NEVER throws — it catches and logs errors silently so that
 * an audit failure never breaks the parent business transaction.
 */
export async function createAuditLog(input: CreateAuditLogInput): Promise<void> {
  try {
    const ipAddress = input.request
      ? String(
          input.request.headers['x-forwarded-for']?.toString().split(',')[0] ||
            input.request.socket?.remoteAddress ||
            'unknown',
        )
      : undefined;

    const userAgent = input.request?.headers['user-agent'];

    let resolvedUserId: Types.ObjectId | undefined;
    if (input.userId) {
      const raw = input.userId.toString();
      if (Types.ObjectId.isValid(raw)) {
        resolvedUserId = new Types.ObjectId(raw);
      }
    }

    await AuditLog.create({
      userId: resolvedUserId,
      userFullName: input.userFullName,
      userRole: input.userRole,
      action: input.action,
      module: input.module,
      entityType: input.entityType,
      entityId: input.entityId,
      description: input.description,
      metadata: input.metadata,
      ipAddress,
      userAgent,
    });
  } catch (err) {
    // Log to server console but do NOT re-throw — audit errors are non-fatal
    console.error('[AuditLog] Failed to write audit record:', err);
  }
}

// ─── Query ─────────────────────────────────────────────────────────────────────

export async function getAuditLogs(params: AuditLogQueryParams) {
  const {
    page = 1,
    limit = 20,
    search,
    userId,
    role,
    module,
    action,
    startDate,
    endDate,
    sort = 'desc',
  } = params;

  const filter: Record<string, unknown> = {};

  if (userId && Types.ObjectId.isValid(userId)) {
    filter.userId = new Types.ObjectId(userId);
  }

  if (role) {
    filter.userRole = role.toLowerCase();
  }

  if (module) {
    filter.module = module.toUpperCase();
  }

  if (action) {
    filter.action = action.toUpperCase();
  }

  if (search) {
    filter.$or = [
      { description: { $regex: search, $options: 'i' } },
      { userFullName: { $regex: search, $options: 'i' } },
      { entityType: { $regex: search, $options: 'i' } },
      { entityId: { $regex: search, $options: 'i' } },
    ];
  }

  if (startDate || endDate) {
    const dateFilter: Record<string, Date> = {};
    if (startDate) dateFilter.$gte = new Date(startDate);
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      dateFilter.$lte = end;
    }
    filter.createdAt = dateFilter;
  }

  const skip = (page - 1) * limit;
  const sortOrder = sort === 'asc' ? 1 : -1;

  const [items, totalItems] = await Promise.all([
    AuditLog.find(filter)
      .sort({ createdAt: sortOrder })
      .skip(skip)
      .limit(limit)
      .lean(),
    AuditLog.countDocuments(filter),
  ]);

  return {
    items,
    pagination: buildPaginationMeta(page, limit, totalItems),
  };
}

// ─── Get by ID ─────────────────────────────────────────────────────────────────

export async function getAuditLogById(id: string) {
  if (!Types.ObjectId.isValid(id)) {
    throw new Error('Invalid audit log ID.');
  }
  return AuditLog.findById(id).lean();
}
