/* eslint-disable @typescript-eslint/no-explicit-any */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { inventoryApi } from '../../../api/inventory.api';
import type {
  CreateInventoryItemData,
  StockAdjustmentData,
  CreatePurchaseData,
  CreateRecipeData,
} from '../../../api/inventory.api';
import toast from 'react-hot-toast';

// ─── Query Keys ───────────────────────────────────────────────────────────────
export const INVENTORY_KEYS = {
  all: ['inventory'] as const,
  dashboard: () => [...INVENTORY_KEYS.all, 'dashboard'] as const,
  items: (params?: Record<string, any>) => [...INVENTORY_KEYS.all, 'items', params] as const,
  item: (id: string) => [...INVENTORY_KEYS.all, 'items', id] as const,
  lowStock: () => [...INVENTORY_KEYS.all, 'low-stock'] as const,
  suppliers: (params?: Record<string, any>) =>
    [...INVENTORY_KEYS.all, 'suppliers', params] as const,
  supplier: (id: string) => [...INVENTORY_KEYS.all, 'suppliers', id] as const,
  purchases: (params?: Record<string, any>) =>
    [...INVENTORY_KEYS.all, 'purchases', params] as const,
  purchase: (id: string) => [...INVENTORY_KEYS.all, 'purchases', id] as const,
  movements: (params?: Record<string, any>) =>
    [...INVENTORY_KEYS.all, 'movements', params] as const,
  recipes: (params?: Record<string, any>) => [...INVENTORY_KEYS.all, 'recipes', params] as const,
  recipe: (id: string) => [...INVENTORY_KEYS.all, 'recipes', id] as const,
};

// ─── Inventory Dashboard ──────────────────────────────────────────────────────

export function useInventoryDashboard() {
  return useQuery({
    queryKey: INVENTORY_KEYS.dashboard(),
    queryFn: () => inventoryApi.getDashboard(),
    staleTime: 30000,
    refetchInterval: 60000,
  });
}

// ─── Inventory Items ──────────────────────────────────────────────────────────

export function useInventoryItems(params?: Record<string, any>) {
  return useQuery({
    queryKey: INVENTORY_KEYS.items(params),
    queryFn: () => inventoryApi.getItems(params),
    staleTime: 15000,
  });
}

export function useInventoryItem(id: string) {
  return useQuery({
    queryKey: INVENTORY_KEYS.item(id),
    queryFn: () => inventoryApi.getItemById(id),
    enabled: Boolean(id),
  });
}

export function useLowStockItems() {
  return useQuery({
    queryKey: INVENTORY_KEYS.lowStock(),
    queryFn: () => inventoryApi.getLowStock(),
    staleTime: 15000,
    refetchInterval: 60000,
  });
}

export function useCreateInventoryItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateInventoryItemData) => inventoryApi.createItem(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: INVENTORY_KEYS.all });
      toast.success('Inventory item created successfully!');
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || 'Failed to create inventory item.');
    },
  });
}

export function useUpdateInventoryItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CreateInventoryItemData> }) =>
      inventoryApi.updateItem(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: INVENTORY_KEYS.all });
      toast.success('Inventory item updated successfully!');
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || 'Failed to update inventory item.');
    },
  });
}

export function useUpdateInventoryStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      inventoryApi.updateItemStatus(id, isActive),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: INVENTORY_KEYS.all });
      toast.success(`Item ${vars.isActive ? 'activated' : 'deactivated'} successfully.`);
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || 'Failed to update status.');
    },
  });
}

export function useDeleteInventoryItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => inventoryApi.deleteItem(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: INVENTORY_KEYS.all });
      toast.success('Inventory item deleted.');
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || 'Failed to delete inventory item.');
    },
  });
}

// ─── Stock Adjustments ────────────────────────────────────────────────────────

export function useAdjustStock() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: StockAdjustmentData) => inventoryApi.adjustStock(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: INVENTORY_KEYS.all });
      toast.success('Stock adjusted successfully!');
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || 'Failed to adjust stock.');
    },
  });
}

// ─── Stock Movements ──────────────────────────────────────────────────────────

export function useStockMovements(params?: Record<string, any>) {
  return useQuery({
    queryKey: INVENTORY_KEYS.movements(params),
    queryFn: () => inventoryApi.getMovements(params),
    staleTime: 15000,
  });
}

// ─── Suppliers ────────────────────────────────────────────────────────────────

export function useSuppliers(params?: Record<string, any>) {
  return useQuery({
    queryKey: INVENTORY_KEYS.suppliers(params),
    queryFn: () => inventoryApi.getSuppliers(params),
    staleTime: 30000,
  });
}

export function useSupplierById(id: string) {
  return useQuery({
    queryKey: INVENTORY_KEYS.supplier(id),
    queryFn: () => inventoryApi.getSupplierById(id),
    enabled: Boolean(id),
  });
}

export function useCreateSupplier() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => inventoryApi.createSupplier(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: INVENTORY_KEYS.suppliers() });
      toast.success('Supplier created successfully!');
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || 'Failed to create supplier.');
    },
  });
}

export function useUpdateSupplier() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => inventoryApi.updateSupplier(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: INVENTORY_KEYS.suppliers() });
      toast.success('Supplier updated successfully!');
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || 'Failed to update supplier.');
    },
  });
}

// ─── Purchases ────────────────────────────────────────────────────────────────

export function usePurchases(params?: Record<string, any>) {
  return useQuery({
    queryKey: INVENTORY_KEYS.purchases(params),
    queryFn: () => inventoryApi.getPurchases(params),
    staleTime: 15000,
  });
}

export function usePurchaseById(id: string) {
  return useQuery({
    queryKey: INVENTORY_KEYS.purchase(id),
    queryFn: () => inventoryApi.getPurchaseById(id),
    enabled: Boolean(id),
  });
}

export function useCreatePurchase() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreatePurchaseData) => inventoryApi.createPurchase(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: INVENTORY_KEYS.all });
      toast.success('Purchase created successfully!');
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || 'Failed to create purchase.');
    },
  });
}

export function useUpdatePurchaseStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status, notes }: { id: string; status: string; notes?: string }) =>
      inventoryApi.updatePurchaseStatus(id, status, notes),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: INVENTORY_KEYS.all });
      const msg =
        vars.status === 'completed'
          ? 'Purchase completed – inventory updated!'
          : `Purchase ${vars.status}.`;
      toast.success(msg);
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || 'Failed to update purchase status.');
    },
  });
}

// ─── Recipes ──────────────────────────────────────────────────────────────────

export function useRecipes(params?: Record<string, any>) {
  return useQuery({
    queryKey: INVENTORY_KEYS.recipes(params),
    queryFn: () => inventoryApi.getRecipes(params),
    staleTime: 30000,
  });
}

export function useRecipeById(id: string) {
  return useQuery({
    queryKey: INVENTORY_KEYS.recipe(id),
    queryFn: () => inventoryApi.getRecipeById(id),
    enabled: Boolean(id),
  });
}

export function useCreateRecipe() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateRecipeData) => inventoryApi.createRecipe(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: INVENTORY_KEYS.recipes() });
      toast.success('Recipe created successfully!');
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || 'Failed to create recipe.');
    },
  });
}

export function useUpdateRecipe() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => inventoryApi.updateRecipe(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: INVENTORY_KEYS.recipes() });
      toast.success('Recipe updated successfully!');
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || 'Failed to update recipe.');
    },
  });
}

export function useDeleteRecipe() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => inventoryApi.deleteRecipe(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: INVENTORY_KEYS.recipes() });
      toast.success('Recipe deleted.');
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || 'Failed to delete recipe.');
    },
  });
}
