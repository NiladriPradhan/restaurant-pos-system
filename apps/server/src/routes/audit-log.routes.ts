import { Router } from 'express';
import { authenticate } from '../middlewares/authenticate.js';
import { authorize } from '../middlewares/authorize.js';
import * as auditLogController from '../controllers/audit-log.controller.js';

// Only admin & manager can view audit logs
const router = Router();

router.use(authenticate);
router.use(authorize('admin', 'manager'));

router.get('/', auditLogController.getAuditLogs);
router.get('/:id', auditLogController.getAuditLogById);

export const auditLogRouter = router;
