// Re-export from the shared types package with any feature-specific additions
export type {
  InventoryItem,
  Supplier,
  StockMovement,
  StockMovementType,
  Purchase,
  PurchaseItem,
  PurchaseStatus,
  Recipe,
  RecipeIngredient,
  InventoryDashboard,
  LowStockItem,
} from '@restaurant-pos/types';

export interface PaginatedResponse<T> {
  success: boolean;
  data: {
    items: T[];
    pagination: {
      page: number;
      limit: number;
      totalItems: number;
      totalPages: number;
      hasNext: boolean;
      hasPrevious: boolean;
    };
  };
  message: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string;
}

export type AdjustmentType = 'increase' | 'decrease' | 'wastage' | 'damaged' | 'expired' | 'correction';

export type InventoryTab = 'dashboard' | 'items' | 'suppliers' | 'purchases' | 'movements' | 'recipes' | 'low-stock';
