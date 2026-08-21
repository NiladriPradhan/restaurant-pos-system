import type { Request, Response, NextFunction } from 'express';
import * as auditLogService from '../services/audit-log.service.js';
import { sendPaginated, sendSuccess } from '../utils/api-response.js';
import { AppError } from '../errors/app-error.js';

export async function getAuditLogs(req: Request, res: Response, next: NextFunction) {
  try {
    const params: auditLogService.AuditLogQueryParams = {
      page: req.query.page ? Number(req.query.page) : undefined,
      limit: req.query.limit ? Number(req.query.limit) : undefined,
      search: req.query.search ? String(req.query.search) : undefined,
      userId: req.query.userId ? String(req.query.userId) : undefined,
      role: req.query.role ? String(req.query.role) : undefined,
      module: req.query.module ? String(req.query.module) : undefined,
      action: req.query.action ? String(req.query.action) : undefined,
      startDate: req.query.startDate ? String(req.query.startDate) : undefined,
      endDate: req.query.endDate ? String(req.query.endDate) : undefined,
      sort: req.query.sort === 'asc' ? 'asc' : 'desc',
    };

    const result = await auditLogService.getAuditLogs(params);
    return sendPaginated(res, result.items, result.pagination, 'Audit logs retrieved successfully.');
  } catch (error) {
    return next(error);
  }
}

export async function getAuditLogById(req: Request<{ id: string }>, res: Response, next: NextFunction) {
  try {
    const log = await auditLogService.getAuditLogById(req.params.id);
    if (!log) {
      return next(AppError.notFound('Audit log record not found.'));
    }
    return sendSuccess(res, log, 'Audit log retrieved successfully.');
  } catch (error) {
    return next(error);
  }
}
