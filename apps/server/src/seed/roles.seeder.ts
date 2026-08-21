import { Role } from '../models/index.js';
import { PERMISSIONS } from '@restaurant-pos/constants';

export async function seedRoles() {
  const roles = [
    {
      name: 'admin',
      description: 'Full system access',
      permissions: ['*'],
    },
    {
      name: 'manager',
      description: 'Manages daily restaurant operations',
      permissions: [
        'orders.*',
        'menu.*',
        'categories.*',
        'inventory.*',
        'customers.*',
        PERMISSIONS.REPORTS_VIEW,
        PERMISSIONS.CUSTOMER_CREATE,
        PERMISSIONS.CUSTOMER_READ,
        PERMISSIONS.CUSTOMER_UPDATE,
        PERMISSIONS.CUSTOMER_DELETE,
        PERMISSIONS.PAYMENT_PROCESS,
        PERMISSIONS.PAYMENT_READ,
        PERMISSIONS.PAYMENT_REFUND,
        PERMISSIONS.RECEIPT_VIEW,
        PERMISSIONS.RECEIPT_PRINT,
        PERMISSIONS.RECEIPT_REPRINT,
      ],
    },
    {
      name: 'cashier',
      description: 'Creates customer orders and prints bills',
      permissions: [
        PERMISSIONS.ORDER_CREATE,
        PERMISSIONS.ORDER_READ,
        PERMISSIONS.ORDER_UPDATE,
        PERMISSIONS.PAYMENT_PROCESS,
        PERMISSIONS.CUSTOMER_CREATE,
        PERMISSIONS.CUSTOMER_READ,
        PERMISSIONS.CUSTOMER_UPDATE,
        PERMISSIONS.CATEGORY_READ,
        PERMISSIONS.MENU_READ,
        PERMISSIONS.RECEIPT_VIEW,
        PERMISSIONS.RECEIPT_PRINT,
        PERMISSIONS.RECEIPT_REPRINT,
        PERMISSIONS.INVENTORY_READ,
      ],
    },
    {
      name: 'kitchen',
      description: 'Views and updates food preparation status',
      permissions: [
        PERMISSIONS.ORDER_READ,
        PERMISSIONS.ORDER_STATUS_UPDATE,
        PERMISSIONS.KITCHEN_READ,
        PERMISSIONS.KITCHEN_STATUS_UPDATE,
        PERMISSIONS.CATEGORY_READ,
        PERMISSIONS.MENU_READ,
        PERMISSIONS.INVENTORY_READ,
        PERMISSIONS.RECIPE_READ,
      ],
    },
    {
      name: 'waiter',
      description: 'Takes customer orders',
      permissions: [
        PERMISSIONS.ORDER_CREATE,
        PERMISSIONS.ORDER_READ,
        PERMISSIONS.ORDER_UPDATE,
        PERMISSIONS.CUSTOMER_CREATE,
        PERMISSIONS.CUSTOMER_READ,
        PERMISSIONS.CATEGORY_READ,
        PERMISSIONS.MENU_READ,
        PERMISSIONS.RECEIPT_VIEW,
      ],
    },
  ];

  console.log('Seeding roles...');

  for (const role of roles) {
    await Role.findOneAndUpdate(
      { name: role.name },
      {
        $set: {
          description: role.description,
          permissions: role.permissions,
        },
      },
      { upsert: true, new: true }
    );
  }

  console.log('Roles seeded successfully.');
}
