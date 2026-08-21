export const PERMISSIONS = {
  // Roles
  ROLE_CREATE: 'roles.create',
  ROLE_READ: 'roles.read',
  ROLE_UPDATE: 'roles.update',
  ROLE_DELETE: 'roles.delete',

  // Users
  USER_CREATE: 'users.create',
  USER_READ: 'users.read',
  USER_UPDATE: 'users.update',
  USER_DELETE: 'users.delete',

  // Categories
  CATEGORY_CREATE: 'categories.create',
  CATEGORY_READ: 'categories.read',
  CATEGORY_UPDATE: 'categories.update',
  CATEGORY_DELETE: 'categories.delete',

  // Menu Items
  MENU_CREATE: 'menu.create',
  MENU_READ: 'menu.read',
  MENU_UPDATE: 'menu.update',
  MENU_DELETE: 'menu.delete',

  // Orders
  ORDER_CREATE: 'orders.create',
  ORDER_READ: 'orders.read',
  ORDER_UPDATE: 'orders.update',
  ORDER_DELETE: 'orders.delete',
  ORDER_STATUS_UPDATE: 'orders.status_update',
  KITCHEN_READ: 'kitchen.read',
  KITCHEN_STATUS_UPDATE: 'kitchen.status_update',

  // Payments
  PAYMENT_PROCESS: 'payments.process',
  PAYMENT_READ: 'payments.read',
  PAYMENT_REFUND: 'payments.refund',

  // Customers
  CUSTOMER_CREATE: 'customers.create',
  CUSTOMER_READ: 'customers.read',
  CUSTOMER_UPDATE: 'customers.update',
  CUSTOMER_DELETE: 'customers.delete',

  // Inventory Items
  INVENTORY_CREATE: 'inventory.create',
  INVENTORY_READ: 'inventory.read',
  INVENTORY_UPDATE: 'inventory.update',
  INVENTORY_DELETE: 'inventory.delete',

  // Suppliers
  SUPPLIER_CREATE: 'inventory.suppliers.create',
  SUPPLIER_READ: 'inventory.suppliers.read',
  SUPPLIER_UPDATE: 'inventory.suppliers.update',
  SUPPLIER_DELETE: 'inventory.suppliers.delete',

  // Purchases
  PURCHASE_CREATE: 'inventory.purchases.create',
  PURCHASE_READ: 'inventory.purchases.read',
  PURCHASE_UPDATE: 'inventory.purchases.update',

  // Stock Adjustments
  STOCK_ADJUST: 'inventory.adjustments.create',
  STOCK_MOVEMENTS_READ: 'inventory.movements.read',

  // Recipes
  RECIPE_CREATE: 'inventory.recipes.create',
  RECIPE_READ: 'inventory.recipes.read',
  RECIPE_UPDATE: 'inventory.recipes.update',
  RECIPE_DELETE: 'inventory.recipes.delete',

  // Inventory Dashboard
  INVENTORY_DASHBOARD: 'inventory.dashboard',

  // Expenses
  EXPENSE_CREATE: 'expenses.create',
  EXPENSE_READ: 'expenses.read',
  EXPENSE_UPDATE: 'expenses.update',
  EXPENSE_DELETE: 'expenses.delete',

  // Receipts / Bill Printing
  RECEIPT_VIEW: 'receipts.view',
  RECEIPT_PRINT: 'receipts.print',
  RECEIPT_REPRINT: 'receipts.reprint',

  // Settings, Reports & Dashboard
  SETTINGS_UPDATE: 'settings.update',
  REPORTS_VIEW: 'reports.view',
  DASHBOARD_VIEW: 'dashboard.view',
} as const;

export const ALL_PERMISSIONS = Object.values(PERMISSIONS);
export type PermissionType = typeof PERMISSIONS[keyof typeof PERMISSIONS];
