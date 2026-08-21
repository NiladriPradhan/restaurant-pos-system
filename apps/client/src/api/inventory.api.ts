import { apiClient } from '../lib/axios';
import type {
  Supplier,
  InventoryDashboard,
} from '@restaurant-pos/types';

// ─── Inventory Items ──────────────────────────────────────────────────────────

export interface InventoryItemQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  isActive?: boolean;
  lowStock?: boolean;
  outOfStock?: boolean;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface CreateInventoryItemData {
  name: string;
  sku: string;
  category: string;
  unit: string;
  currentStock?: number;
  minimumStock?: number;
  maximumStock?: number;
  costPrice?: number;
  supplier?: string | null;
  description?: string;
  isActive?: boolean;
}

export interface StockAdjustmentData {
  inventoryItem: string;
  adjustmentType: 'increase' | 'decrease' | 'wastage' | 'damaged' | 'expired' | 'correction';
  quantity: number;
  reason: string;
  notes?: string;
}

export interface CreatePurchaseData {
  supplier?: string | null;
  supplierId?: string | null;
  purchaseDate?: string;
  date?: string;
  items?: Array<{
    inventoryItem: string;
    quantity: number;
    unit: string;
    unitCost: number;
    tax?: number;
    discount?: number;
  }>;
  status?: 'draft' | 'completed';
  notes?: string;
}

export interface CreateRecipeData {
  menuItem: string;
  ingredients: Array<{
    inventoryItem: string;
    quantity: number;
    unit: string;
  }>;
  notes?: string;
  isActive?: boolean;
}

export const inventoryApi = {
  // Dashboard
  getDashboard: async (): Promise<{ data: InventoryDashboard }> => {
    const res = await apiClient.get('/inventory/dashboard');
    return res.data;
  },

  // Inventory Items
  getItems: async (params?: InventoryItemQueryParams) => {
    const res = await apiClient.get('/inventory/items', { params });
    return res.data;
  },
  getItemById: async (id: string) => {
    const res = await apiClient.get(`/inventory/items/${id}`);
    return res.data;
  },
  createItem: async (data: CreateInventoryItemData) => {
    const res = await apiClient.post('/inventory/items', data);
    return res.data;
  },
  updateItem: async (id: string, data: Partial<CreateInventoryItemData>) => {
    const res = await apiClient.put(`/inventory/items/${id}`, data);
    return res.data;
  },
  updateItemStatus: async (id: string, isActive: boolean) => {
    const res = await apiClient.patch(`/inventory/items/${id}/status`, { isActive });
    return res.data;
  },
  deleteItem: async (id: string) => {
    const res = await apiClient.delete(`/inventory/items/${id}`);
    return res.data;
  },
  getLowStock: async () => {
    const res = await apiClient.get('/inventory/low-stock');
    return res.data;
  },

  // Stock Adjustments
  adjustStock: async (data: StockAdjustmentData) => {
    const res = await apiClient.post('/inventory/adjustments', data);
    return res.data;
  },

  // Stock Movements
  getMovements: async (params?: { page?: number; limit?: number; itemId?: string; movementType?: string; startDate?: string; endDate?: string }) => {
    const res = await apiClient.get('/inventory/movements', { params });
    return res.data;
  },

  // Suppliers
  getSuppliers: async (params?: { page?: number; limit?: number; search?: string; isActive?: boolean }) => {
    const res = await apiClient.get('/inventory/suppliers', { params });
    return res.data;
  },
  getSupplierById: async (id: string) => {
    const res = await apiClient.get(`/inventory/suppliers/${id}`);
    return res.data;
  },
  createSupplier: async (data: Partial<Supplier>) => {
    const res = await apiClient.post('/inventory/suppliers', data);
    return res.data;
  },
  updateSupplier: async (id: string, data: Partial<Supplier>) => {
    const res = await apiClient.put(`/inventory/suppliers/${id}`, data);
    return res.data;
  },

  // Purchases
  getPurchases: async (params?: { page?: number; limit?: number; status?: string; search?: string; startDate?: string; endDate?: string }) => {
    const res = await apiClient.get('/inventory/purchases', { params });
    return res.data;
  },
  getPurchaseById: async (id: string) => {
    const res = await apiClient.get(`/inventory/purchases/${id}`);
    return res.data;
  },
  createPurchase: async (data: CreatePurchaseData) => {
    const res = await apiClient.post('/inventory/purchases', data);
    return res.data;
  },
  updatePurchaseStatus: async (id: string, status: string, notes?: string) => {
    const res = await apiClient.patch(`/inventory/purchases/${id}/status`, { status, notes });
    return res.data;
  },

  // Recipes
  getRecipes: async (params?: { page?: number; limit?: number; search?: string }) => {
    const res = await apiClient.get('/inventory/recipes', { params });
    return res.data;
  },
  getRecipeById: async (id: string) => {
    const res = await apiClient.get(`/inventory/recipes/${id}`);
    return res.data;
  },
  createRecipe: async (data: CreateRecipeData) => {
    const res = await apiClient.post('/inventory/recipes', data);
    return res.data;
  },
  updateRecipe: async (id: string, data: Partial<CreateRecipeData>) => {
    const res = await apiClient.put(`/inventory/recipes/${id}`, data);
    return res.data;
  },
  deleteRecipe: async (id: string) => {
    const res = await apiClient.delete(`/inventory/recipes/${id}`);
    return res.data;
  },
};
