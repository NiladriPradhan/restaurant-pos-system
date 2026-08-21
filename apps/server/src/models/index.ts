export { Role, type IRole } from './role.model.js';
export { User, type IUser } from './user.model.js';
export { Category, type ICategory } from './category.model.js';
export { MenuItem, type IMenuItem } from './menu-item.model.js';
export { Customer, type ICustomer, type CustomerType } from './customer.model.js';
export {
  Order,
  type IOrder,
  type IOrderItem,
  type OrderStatus,
  type PaymentStatus,
  type OrderPaymentMethod,
} from './order.model.js';
export { Payment, type IPayment, type PaymentMethod } from './payment.model.js';
export {
  InventoryItem,
  StockMovement,
  StockTransaction, // backward compat alias
  Supplier,
  Purchase,
  Recipe,
  type IInventoryItem,
  type IStockMovement,
  type IStockTransaction,
  type StockMovementType,
  type StockTransactionType,
  type StockReferenceType,
  type ISupplier,
  type IPurchase,
  type IPurchaseItem,
  type PurchaseStatus,
  type IRecipe,
  type IRecipeIngredient,
} from './inventory.model.js';
export { Expense, type IExpense, type ExpensePaymentMethod } from './expense.model.js';
export { Settings, type ISettings } from './settings.model.js';
export { PrintLog, type IPrintLog, type PrintAction } from './print-log.model.js';
