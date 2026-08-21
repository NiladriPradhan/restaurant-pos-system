import { Schema, model, type Document, type Types } from 'mongoose';

// ─── Units ────────────────────────────────────────────────────────────────────

export const SUPPORTED_UNITS = [
  'piece',
  'gram',
  'kilogram',
  'milliliter',
  'liter',
  'pack',
  'bottle',
  'box',
  'kg',
  'g',
  'ml',
  'l',
  'pcs',
  'packet',
] as const;

export type SupportedUnit = (typeof SUPPORTED_UNITS)[number];

// ─── Inventory Category ───────────────────────────────────────────────────────

export const INVENTORY_CATEGORIES = [
  'Dairy',
  'Vegetables',
  'Meat',
  'Bakery',
  'Coffee',
  'Beverages',
  'Packaging',
  'Spices',
  'Frozen Food',
  'Cleaning Items',
  'Other',
] as const;

// ─── Inventory Item ───────────────────────────────────────────────────────────

export interface IInventoryItem extends Document {
  _id: Types.ObjectId;
  name: string;
  sku: string;
  category: string;
  unit: string;
  currentStock: number;
  minimumStock: number;
  maximumStock: number;
  costPrice: number;
  supplier: Types.ObjectId | null;
  description: string;
  isActive: boolean;
  isDeleted: boolean;
  deletedAt: Date | null;
  createdBy: Types.ObjectId | null;
  updatedBy: Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const inventoryItemSchema = new Schema<IInventoryItem>(
  {
    name: {
      type: String,
      required: [true, 'Inventory item name is required.'],
      trim: true,
    },
    sku: {
      type: String,
      required: [true, 'SKU is required.'],
      trim: true,
      unique: true,
      uppercase: true,
    },
    category: {
      type: String,
      trim: true,
      default: 'Other',
    },
    unit: {
      type: String,
      required: [true, 'Unit is required.'],
      trim: true,
    },
    currentStock: {
      type: Number,
      default: 0,
      min: [0, 'Stock cannot be negative.'],
    },
    minimumStock: {
      type: Number,
      default: 0,
      min: [0, 'Minimum stock cannot be negative.'],
    },
    maximumStock: {
      type: Number,
      default: 0,
      min: [0, 'Maximum stock cannot be negative.'],
    },
    costPrice: {
      type: Number,
      default: 0,
      min: [0, 'Cost price cannot be negative.'],
    },
    supplier: {
      type: Schema.Types.ObjectId,
      ref: 'Supplier',
      default: null,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
    collection: 'inventoryItems',
  },
);

inventoryItemSchema.index({ name: 1 });
inventoryItemSchema.index({ currentStock: 1 });
inventoryItemSchema.index({ isDeleted: 1 });
inventoryItemSchema.index({ isActive: 1 });
inventoryItemSchema.index({ supplier: 1 });

export const InventoryItem = model<IInventoryItem>('InventoryItem', inventoryItemSchema);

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

export type StockReferenceType = 'Purchase' | 'Order' | 'Adjustment' | 'Manual';

export interface IStockMovement extends Document {
  _id: Types.ObjectId;
  inventoryItem: Types.ObjectId;
  movementType: StockMovementType;
  quantity: number; // positive = in, negative = out
  previousStock: number;
  newStock: number;
  referenceType: StockReferenceType;
  referenceId: Types.ObjectId | null;
  referenceNumber: string;
  reason: string;
  notes: string;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const stockMovementSchema = new Schema<IStockMovement>(
  {
    inventoryItem: {
      type: Schema.Types.ObjectId,
      ref: 'InventoryItem',
      required: [true, 'Inventory item reference is required.'],
    },
    movementType: {
      type: String,
      required: [true, 'Movement type is required.'],
      enum: {
        values: ['purchase', 'sale', 'adjustment', 'wastage', 'damage', 'return', 'opening_stock', 'expired'],
        message: '{VALUE} is not a valid movement type.',
      },
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required.'],
    },
    previousStock: {
      type: Number,
      required: [true, 'Previous stock is required.'],
    },
    newStock: {
      type: Number,
      required: [true, 'New stock is required.'],
    },
    referenceType: {
      type: String,
      enum: ['Purchase', 'Order', 'Adjustment', 'Manual'],
      default: 'Manual',
    },
    referenceId: {
      type: Schema.Types.ObjectId,
      default: null,
    },
    referenceNumber: {
      type: String,
      trim: true,
      default: '',
    },
    reason: {
      type: String,
      trim: true,
      default: '',
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Created-by user reference is required.'],
    },
  },
  {
    timestamps: true,
    collection: 'stockMovements',
  },
);

stockMovementSchema.index({ inventoryItem: 1 });
stockMovementSchema.index({ movementType: 1 });
stockMovementSchema.index({ createdAt: -1 });
stockMovementSchema.index({ referenceId: 1 });
stockMovementSchema.index({ referenceType: 1, referenceId: 1 });

export const StockMovement = model<IStockMovement>('StockMovement', stockMovementSchema);

// Keep backward compat alias for old StockTransaction references
export const StockTransaction = StockMovement;
export type IStockTransaction = IStockMovement;
export type StockTransactionType = StockMovementType;

// ─── Supplier ─────────────────────────────────────────────────────────────────

export interface ISupplier extends Document {
  _id: Types.ObjectId;
  name: string;
  phone: string;
  email: string;
  address: string;
  gstNumber: string;
  contactPerson: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const supplierSchema = new Schema<ISupplier>(
  {
    name: {
      type: String,
      required: [true, 'Supplier name is required.'],
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
    address: {
      type: String,
      trim: true,
      default: '',
    },
    gstNumber: {
      type: String,
      trim: true,
      uppercase: true,
      default: '',
    },
    contactPerson: {
      type: String,
      trim: true,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    collection: 'suppliers',
  },
);

supplierSchema.index({ name: 1 });
supplierSchema.index({ isActive: 1 });

export const Supplier = model<ISupplier>('Supplier', supplierSchema);

// ─── Purchase Item (embedded) ─────────────────────────────────────────────────

export interface IPurchaseItem {
  inventoryItem: Types.ObjectId;
  itemName: string;
  quantity: number;
  unit: string;
  unitCost: number;
  tax: number;
  discount: number;
  totalCost: number;
}

const purchaseItemSchema = new Schema<IPurchaseItem>(
  {
    inventoryItem: {
      type: Schema.Types.ObjectId,
      ref: 'InventoryItem',
      required: [true, 'Inventory item is required.'],
    },
    itemName: {
      type: String,
      required: true,
      trim: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: [0.001, 'Quantity must be positive.'],
    },
    unit: {
      type: String,
      required: true,
      trim: true,
    },
    unitCost: {
      type: Number,
      required: true,
      min: [0, 'Unit cost cannot be negative.'],
    },
    tax: {
      type: Number,
      default: 0,
      min: 0,
    },
    discount: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalCost: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: false },
);

// ─── Purchase ─────────────────────────────────────────────────────────────────

export type PurchaseStatus = 'draft' | 'completed' | 'cancelled';

export interface IPurchase extends Document {
  _id: Types.ObjectId;
  purchaseNumber: string;
  supplier: Types.ObjectId | null;
  purchaseDate: Date;
  items: IPurchaseItem[];
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
  status: PurchaseStatus;
  notes: string;
  inventoryProcessed: boolean;
  createdBy: Types.ObjectId;
  updatedBy: Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const purchaseSchema = new Schema<IPurchase>(
  {
    purchaseNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    supplier: {
      type: Schema.Types.ObjectId,
      ref: 'Supplier',
      default: null,
    },
    purchaseDate: {
      type: Date,
      required: true,
      default: Date.now,
    },
    items: {
      type: [purchaseItemSchema],
      required: true,
      validate: {
        validator: (items: IPurchaseItem[]) => items.length > 0,
        message: 'Purchase must contain at least one item.',
      },
    },
    subtotal: {
      type: Number,
      default: 0,
      min: 0,
    },
    taxAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    discountAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    status: {
      type: String,
      enum: ['draft', 'completed', 'cancelled'],
      default: 'draft',
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
    inventoryProcessed: {
      type: Boolean,
      default: false,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
    collection: 'purchases',
  },
);

purchaseSchema.index({ supplier: 1 });
purchaseSchema.index({ purchaseDate: -1 });
purchaseSchema.index({ status: 1 });

export const Purchase = model<IPurchase>('Purchase', purchaseSchema);

// ─── Recipe Ingredient (embedded) ────────────────────────────────────────────

export interface IRecipeIngredient {
  inventoryItem: Types.ObjectId;
  itemName: string;
  quantity: number;
  unit: string;
}

const recipeIngredientSchema = new Schema<IRecipeIngredient>(
  {
    inventoryItem: {
      type: Schema.Types.ObjectId,
      ref: 'InventoryItem',
      required: [true, 'Inventory item is required.'],
    },
    itemName: {
      type: String,
      required: true,
      trim: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: [0.001, 'Ingredient quantity must be positive.'],
    },
    unit: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { _id: false },
);

// ─── Recipe ───────────────────────────────────────────────────────────────────

export interface IRecipe extends Document {
  _id: Types.ObjectId;
  menuItem: Types.ObjectId;
  menuItemName: string;
  ingredients: IRecipeIngredient[];
  notes: string;
  isActive: boolean;
  createdBy: Types.ObjectId | null;
  updatedBy: Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const recipeSchema = new Schema<IRecipe>(
  {
    menuItem: {
      type: Schema.Types.ObjectId,
      ref: 'MenuItem',
      required: [true, 'Menu item is required.'],
      unique: true, // one recipe per menu item
    },
    menuItemName: {
      type: String,
      required: true,
      trim: true,
    },
    ingredients: {
      type: [recipeIngredientSchema],
      required: true,
      validate: {
        validator: (ings: IRecipeIngredient[]) => ings.length > 0,
        message: 'Recipe must have at least one ingredient.',
      },
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
    collection: 'recipes',
  },
);

recipeSchema.index({ isActive: 1 });

export const Recipe = model<IRecipe>('Recipe', recipeSchema);
