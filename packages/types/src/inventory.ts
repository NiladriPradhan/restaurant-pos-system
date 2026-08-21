// ─── Inventory Item ───────────────────────────────────────────────────────────

export interface InventoryItem {
  _id: string;
  name: string;
  sku: string;
  category: string;
  unit: string;
  currentStock: number;
  minimumStock: number;
  maximumStock: number;
  costPrice: number;
  supplier?: Supplier | string | null;
  description: string;
  isActive: boolean;
  isDeleted: boolean;
  createdBy?: { _id: string; fullName: string } | null;
  updatedBy?: { _id: string; fullName: string } | null;
  createdAt: string;
  updatedAt: string;
}

// ─── Supplier ─────────────────────────────────────────────────────────────────

export interface Supplier {
  _id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  gstNumber: string;
  contactPerson: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// ─── Stock Movement ───────────────────────────────────────────────────────────

export type StockMovementType =
  | 'purchase'
  | 'sale'
  | 'adjustment'
  | 'wastage'
  | 'damage'
  | 'return'
  | 'opening_stock'
  | 'expired';

export interface StockMovement {
  _id: string;
  inventoryItem: InventoryItem | string;
  movementType: StockMovementType;
  quantity: number;
  previousStock: number;
  newStock: number;
  referenceType: 'Purchase' | 'Order' | 'Adjustment' | 'Manual';
  referenceId: string | null;
  referenceNumber: string;
  reason: string;
  notes: string;
  createdBy: { _id: string; fullName: string } | string;
  createdAt: string;
  updatedAt: string;
}

// ─── Purchase ─────────────────────────────────────────────────────────────────

export type PurchaseStatus = 'draft' | 'completed' | 'cancelled';

export interface PurchaseItem {
  inventoryItem: string | InventoryItem;
  itemName: string;
  quantity: number;
  unit: string;
  unitCost: number;
  tax: number;
  discount: number;
  totalCost: number;
}

export interface Purchase {
  _id: string;
  purchaseNumber: string;
  supplier: Supplier | string | null;
  purchaseDate: string;
  items: PurchaseItem[];
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
  status: PurchaseStatus;
  notes: string;
  inventoryProcessed: boolean;
  createdBy: { _id: string; fullName: string } | string;
  createdAt: string;
  updatedAt: string;
}

// ─── Recipe ───────────────────────────────────────────────────────────────────

export interface RecipeIngredient {
  inventoryItem: InventoryItem | string;
  itemName: string;
  quantity: number;
  unit: string;
}

export interface Recipe {
  _id: string;
  menuItem: { _id: string; name: string; sku: string } | string;
  menuItemName: string;
  ingredients: RecipeIngredient[];
  notes: string;
  isActive: boolean;
  createdBy?: { _id: string; fullName: string } | null;
  updatedBy?: { _id: string; fullName: string } | null;
  createdAt: string;
  updatedAt: string;
}

// ─── Inventory Dashboard ──────────────────────────────────────────────────────

export interface InventoryDashboard {
  totalItems: number;
  activeItems: number;
  lowStockItems: number;
  outOfStockItems: number;
  totalInventoryValue: number;
  recentPurchases: Purchase[];
  recentMovements: StockMovement[];
}

// ─── Low Stock Item ───────────────────────────────────────────────────────────

export interface LowStockItem {
  _id: string;
  name: string;
  sku: string;
  unit: string;
  currentStock: number;
  minimumStock: number;
  costPrice: number;
  supplier: Supplier | null;
}
