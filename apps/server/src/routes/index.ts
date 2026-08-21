import { Router } from 'express';
import { authRouter } from './auth.routes.js';
import { roleRouter } from './role.routes.js';
import { userRouter } from './user.routes.js';
import { categoryRouter } from './category.routes.js';
import { menuItemRouter } from './menu-item.routes.js';
import { orderRouter } from './order.routes.js';
import { paymentRouter } from './payment.routes.js';
import { customerRouter } from './customer.routes.js';
import { receiptRouter } from './receipt.routes.js';
import { dashboardRouter } from './dashboard.routes.js';
import { reportRouter } from './report.routes.js';
import { inventoryRouter } from './inventory.routes.js';
import { settingsRouter } from './settings.routes.js';
import { kitchenRouter } from './kitchen.routes.js';
import { auditLogRouter } from './audit-log.routes.js';

export const apiRouter = Router();

apiRouter.get('/', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Restaurant POS API',
    data: {
      version: '1.0.0',
    },
  });
});

// Module routers mounted here:
apiRouter.use('/auth', authRouter);
apiRouter.use('/roles', roleRouter);
apiRouter.use('/users', userRouter);
apiRouter.use('/categories', categoryRouter);
apiRouter.use('/menu', menuItemRouter);
apiRouter.use('/menu-items', menuItemRouter); // alias
apiRouter.use('/orders', orderRouter);
apiRouter.use('/kitchen', kitchenRouter);
apiRouter.use('/payments', paymentRouter);
apiRouter.use('/customers', customerRouter);
apiRouter.use('/receipts', receiptRouter);
apiRouter.use('/dashboard', dashboardRouter);
apiRouter.use('/reports', reportRouter);
apiRouter.use('/inventory', inventoryRouter);
apiRouter.use('/settings', settingsRouter);
apiRouter.use('/audit-logs', auditLogRouter);



