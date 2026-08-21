/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useState, useMemo, useEffect } from 'react';
import {
  Plus, Search, RefreshCw, Edit2, Trash2, BookOpen,
  CheckCircle2, XCircle, ChevronDown, ChevronUp, X, FlaskConical,
} from 'lucide-react';
import { useRecipes, useCreateRecipe, useUpdateRecipe, useDeleteRecipe, useInventoryItems } from '../hooks/useInventory';
import { menuApi } from '../../../api/menu.api';
import { useQuery } from '@tanstack/react-query';
import type { Recipe, InventoryItem } from '@restaurant-pos/types';

// ─── Ingredient row type ──────────────────────────────────────────────────────
interface IngredientRow {
  inventoryItem: string;
  quantity: number;
  unit: string;
}

const EMPTY_INGREDIENT: IngredientRow = { inventoryItem: '', quantity: 0, unit: '' };

// ─── Searchable inventory item select ────────────────────────────────────────
const IngredientItemPicker: React.FC<{
  value: string;
  onChange: (id: string, unit: string) => void;
  allItems: InventoryItem[];
}> = ({ value, onChange, allItems }) => {
  const [q, setQ] = useState('');
  const filtered = useMemo(() => {
    if (!q.trim()) return allItems;
    const lq = q.toLowerCase();
    return allItems.filter(it => it.name.toLowerCase().includes(lq) || it.sku.toLowerCase().includes(lq));
  }, [allItems, q]);

  return (
    <div className="space-y-1">
      <div className="relative">
        <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
        <input
          type="text"
          placeholder="Filter items…"
          value={q}
          onChange={e => setQ(e.target.value)}
          className="w-full pl-8 pr-3 py-1.5 text-xs border rounded-lg bg-slate-50 outline-none focus:ring-1 focus:ring-blue-500"
        />
      </div>
      <select
        required
        size={4}
        value={value}
        onChange={e => {
          const item = allItems.find(it => it._id === e.target.value);
          onChange(e.target.value, item?.unit || '');
        }}
        className="w-full border rounded-lg text-xs bg-white focus:ring-1 focus:ring-blue-500 outline-none"
        style={{ minHeight: '80px' }}
      >
        <option value="" disabled>— select ingredient —</option>
        {filtered.map(it => (
          <option key={it._id} value={it._id}>
            {it.name} ({it.sku}) · {it.currentStock} {it.unit}
          </option>
        ))}
        {filtered.length === 0 && <option disabled>No items match</option>}
      </select>
    </div>
  );
};

// ─── Ingredient editor ────────────────────────────────────────────────────────
const IngredientsEditor: React.FC<{
  ingredients: IngredientRow[];
  onChange: (rows: IngredientRow[]) => void;
  allItems: InventoryItem[];
}> = ({ ingredients, onChange, allItems }) => {
  const update = (idx: number, patch: Partial<IngredientRow>) => {
    const next = ingredients.map((r, i) => i === idx ? { ...r, ...patch } : r);
    onChange(next);
  };
  const remove = (idx: number) => onChange(ingredients.filter((_, i) => i !== idx));
  const add = () => onChange([...ingredients, { ...EMPTY_INGREDIENT }]);

  return (
    <div className="space-y-3">
      {ingredients.map((row, idx) => {
        const selectedItem = allItems.find(it => it._id === row.inventoryItem);
        return (
          <div key={idx} className="border rounded-xl p-3 bg-slate-50 space-y-2">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-semibold text-slate-600">Ingredient {idx + 1}</span>
              {ingredients.length > 1 && (
                <button
                  type="button"
                  onClick={() => remove(idx)}
                  className="text-red-400 hover:text-red-600 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <IngredientItemPicker
              value={row.inventoryItem}
              allItems={allItems}
              onChange={(id, unit) => update(idx, { inventoryItem: id, unit })}
            />
            {selectedItem && (
              <p className="text-xs text-emerald-700 bg-emerald-50 rounded px-2 py-0.5">
                ✓ {selectedItem.name} · Stock: {selectedItem.currentStock} {selectedItem.unit}
              </p>
            )}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-0.5">Quantity</label>
                <input
                  required
                  type="number"
                  min="0.001"
                  step="any"
                  value={row.quantity || ''}
                  onChange={e => update(idx, { quantity: Number(e.target.value) })}
                  placeholder="e.g. 0.5"
                  className="w-full border rounded-lg px-2 py-1.5 text-xs outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-0.5">Unit</label>
                <input
                  required
                  type="text"
                  value={row.unit}
                  onChange={e => update(idx, { unit: e.target.value })}
                  placeholder="kg / pcs / ml"
                  className="w-full border rounded-lg px-2 py-1.5 text-xs outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                />
              </div>
            </div>
          </div>
        );
      })}
      <button
        type="button"
        onClick={add}
        className="w-full flex items-center justify-center gap-1.5 py-2 border-2 border-dashed border-blue-300 rounded-xl text-xs font-semibold text-blue-600 hover:bg-blue-50 transition-colors"
      >
        <Plus className="w-3.5 h-3.5" /> Add Ingredient
      </button>
    </div>
  );
};

// ─── Main page ────────────────────────────────────────────────────────────────
export const RecipesPage: React.FC = () => {
  const [page] = useState(1);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState<Recipe | null>(null);

  React.useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 350);
    return () => clearTimeout(t);
  }, [search]);

  const { data, isLoading, refetch, isFetching } = useRecipes({ page, limit: 15, search: debouncedSearch });
  const recipes: Recipe[] = data?.data?.items || [];

  const createMutation = useCreateRecipe();
  const updateMutation = useUpdateRecipe();
  const deleteMutation = useDeleteRecipe();

  // Fetch inventory items for ingredient pickers
  const { data: itemsData } = useInventoryItems({ limit: 200 });
  const allItems: InventoryItem[] = itemsData?.data?.items || [];

  // Fetch menu items for the menu item picker
  const { data: menuData } = useQuery({
    queryKey: ['menu-items-for-recipes'],
    queryFn: () => menuApi.getMenuItems({ limit: 200, available: undefined }),
    staleTime: 30000,
  });
  const menuItems: any[] = menuData?.data?.items || menuData?.items || [];

  // ─── Create state ───────────────────────────────────────────────────────────
  const [menuSearch, setMenuSearch] = useState('');
  const [selectedMenuId, setSelectedMenuId] = useState('');
  const [ingredients, setIngredients] = useState<IngredientRow[]>([{ ...EMPTY_INGREDIENT }]);
  const [notes, setNotes] = useState('');

  const filteredMenuItems = useMemo(() => {
    if (!menuSearch.trim()) return menuItems;
    const q = menuSearch.toLowerCase();
    return menuItems.filter((m: any) => m.name.toLowerCase().includes(q) || (m.sku || '').toLowerCase().includes(q));
  }, [menuItems, menuSearch]);

  const resetCreate = () => {
    setSelectedMenuId('');
    setMenuSearch('');
    setIngredients([{ ...EMPTY_INGREDIENT }]);
    setNotes('');
    setIsCreateOpen(false);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMenuId) return;
    const valid = ingredients.every(r => r.inventoryItem && r.quantity > 0 && r.unit);
    if (!valid) return;
    createMutation.mutate(
      { menuItem: selectedMenuId, ingredients, notes },
      { onSuccess: resetCreate }
    );
  };

  // ─── Edit state ─────────────────────────────────────────────────────────────
  const [editIngredients, setEditIngredients] = useState<IngredientRow[]>([]);
  const [editNotes, setEditNotes] = useState('');
  const [editActive, setEditActive] = useState(true);

  useEffect(() => {
    if (editingRecipe) {
      setEditIngredients(
        (editingRecipe.ingredients || []).map((ing: any) => ({
          inventoryItem: typeof ing.inventoryItem === 'object' ? ing.inventoryItem._id : ing.inventoryItem,
          quantity: ing.quantity,
          unit: ing.unit,
        }))
      );
      setEditNotes(editingRecipe.notes || '');
      setEditActive(editingRecipe.isActive ?? true);
    }
  }, [editingRecipe]);

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRecipe) return;
    const valid = editIngredients.every(r => r.inventoryItem && r.quantity > 0 && r.unit);
    if (!valid) return;
    updateMutation.mutate(
      { id: editingRecipe._id, data: { ingredients: editIngredients, notes: editNotes, isActive: editActive } },
      { onSuccess: () => setEditingRecipe(null) }
    );
  };

  const handleDelete = (id: string, name: string) => {
    if (confirm(`Delete recipe for "${name}"? This will stop automatic stock deduction for this menu item.`)) {
      deleteMutation.mutate(id);
    }
  };

  const selectedMenuName = menuItems.find((m: any) => m._id === selectedMenuId)?.name;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Recipes &amp; BOM</h2>
          <p className="text-sm text-slate-500">Bill of Materials — link Menu Items to Inventory for auto stock deduction</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => refetch()} disabled={isFetching} className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-sm font-medium transition-colors">
            <RefreshCw className={`w-4 h-4 ${isFetching ? 'animate-spin' : ''}`} /> Refresh
          </button>
          <button
            onClick={() => setIsCreateOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-sm font-semibold shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" /> Create Recipe
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white p-4 rounded-2xl border shadow-xs">
        <div className="relative max-w-sm">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by menu item name…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border rounded-xl text-sm focus:ring-2 focus:ring-purple-500 outline-none"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-slate-500">Loading recipes…</div>
        ) : recipes.length === 0 ? (
          <div className="p-12 text-center">
            <FlaskConical className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500 font-medium">No recipes found.</p>
            <p className="text-slate-400 text-sm mt-1">Create a recipe to enable automatic stock deduction on sales.</p>
          </div>
        ) : (
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b text-xs font-bold text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3 w-8"></th>
                <th className="px-4 py-3">Menu Item</th>
                <th className="px-4 py-3">Ingredients</th>
                <th className="px-4 py-3 text-center">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y text-sm">
              {recipes.map((recipe) => {
                const isExpanded = expandedId === recipe._id;
                return (
                  <React.Fragment key={recipe._id}>
                    <tr className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3">
                        <button
                          onClick={() => setExpandedId(isExpanded ? null : recipe._id)}
                          className="text-slate-400 hover:text-purple-600 transition-colors"
                          title={isExpanded ? 'Collapse' : 'Expand ingredients'}
                        >
                          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <BookOpen className="w-4 h-4 text-purple-500 shrink-0" />
                          <span className="font-semibold text-slate-900">{recipe.menuItemName || 'Unknown'}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        <span className="inline-flex items-center gap-1">
                          <span className="font-bold text-slate-900">{recipe.ingredients.length}</span>
                          {recipe.ingredients.length === 1 ? ' ingredient' : ' ingredients'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        {recipe.isActive ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded-full text-xs font-semibold">
                            <CheckCircle2 className="w-3 h-3" /> Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-slate-100 text-slate-500 rounded-full text-xs font-semibold">
                            <XCircle className="w-3 h-3" /> Inactive
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right space-x-2">
                        <button
                          onClick={() => setEditingRecipe(recipe)}
                          className="text-slate-400 hover:text-amber-600 transition-colors"
                          title="Edit recipe"
                        >
                          <Edit2 className="w-4 h-4 inline" />
                        </button>
                        <button
                          onClick={() => handleDelete(recipe._id, recipe.menuItemName || 'this item')}
                          className="text-slate-400 hover:text-red-600 transition-colors"
                          title="Delete recipe"
                        >
                          <Trash2 className="w-4 h-4 inline" />
                        </button>
                      </td>
                    </tr>
                    {/* Expanded ingredients */}
                    {isExpanded && (
                      <tr>
                        <td colSpan={5} className="bg-purple-50/60 px-8 pb-4 pt-2">
                          <p className="text-xs font-bold text-purple-700 uppercase tracking-wide mb-2">Ingredients (BOM)</p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                            {recipe.ingredients.map((ing: any, idx: number) => {
                              const invItem = typeof ing.inventoryItem === 'object' ? ing.inventoryItem : null;
                              return (
                                <div key={idx} className="bg-white border rounded-xl px-3 py-2 flex items-center justify-between gap-2">
                                  <div>
                                    <p className="text-sm font-semibold text-slate-800">{invItem?.name || ing.itemName || 'Unknown'}</p>
                                    <p className="text-xs text-slate-500">{invItem?.sku || ''}</p>
                                  </div>
                                  <span className="text-xs font-bold text-purple-700 bg-purple-100 px-2 py-0.5 rounded-full whitespace-nowrap">
                                    {ing.quantity} {ing.unit}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                          {recipe.notes && (
                            <p className="mt-3 text-xs text-slate-600 italic">📝 {recipe.notes}</p>
                          )}
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* ─── Create Modal ──────────────────────────────────────────────────── */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-start justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl my-8">
            <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-purple-600" />
                <h3 className="text-lg font-bold">Create Recipe</h3>
              </div>
              <button onClick={resetCreate} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-5">
              {/* Menu item picker */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Menu Item</label>
                <div className="relative mb-2">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    type="text"
                    placeholder="Search menu items…"
                    value={menuSearch}
                    onChange={e => setMenuSearch(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 border rounded-lg text-sm bg-slate-50 outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
                <select
                  required
                  size={5}
                  value={selectedMenuId}
                  onChange={e => setSelectedMenuId(e.target.value)}
                  className="w-full border rounded-lg text-sm bg-white focus:ring-2 focus:ring-purple-500 outline-none"
                  style={{ minHeight: '110px' }}
                >
                  <option value="" disabled>— pick a menu item —</option>
                  {filteredMenuItems.map((m: any) => (
                    <option key={m._id} value={m._id}>{m.name} — ₹{m.price}</option>
                  ))}
                  {filteredMenuItems.length === 0 && <option disabled>No items match</option>}
                </select>
                {selectedMenuName && (
                  <p className="mt-1.5 text-xs text-purple-700 bg-purple-50 rounded-md px-2 py-1">
                    ✓ <strong>{selectedMenuName}</strong>
                  </p>
                )}
              </div>

              {/* Ingredients */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Ingredients (BOM)</label>
                <IngredientsEditor ingredients={ingredients} onChange={setIngredients} allItems={allItems} />
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Notes <span className="font-normal text-slate-400">(optional)</span></label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  placeholder="Preparation steps or remarks…"
                  className="w-full border rounded-lg px-3 py-2 text-sm resize-none outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t">
                <button type="button" onClick={resetCreate} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg text-sm">Cancel</button>
                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="px-5 py-2 bg-purple-600 text-white rounded-lg text-sm font-semibold hover:bg-purple-700 disabled:opacity-50 transition-colors"
                >
                  {createMutation.isPending ? 'Saving…' : 'Save Recipe'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── Edit Modal ────────────────────────────────────────────────────── */}
      {editingRecipe && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-start justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl my-8">
            <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b">
              <div className="flex items-center gap-2">
                <Edit2 className="w-5 h-5 text-amber-600" />
                <h3 className="text-lg font-bold">Edit Recipe</h3>
              </div>
              <button onClick={() => setEditingRecipe(null)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleUpdate} className="p-6 space-y-5">
              {/* Menu item display (read-only) */}
              <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border">
                <BookOpen className="w-5 h-5 text-purple-500 shrink-0" />
                <div>
                  <p className="text-xs text-slate-500 font-medium">Menu Item</p>
                  <p className="font-semibold text-slate-900">{editingRecipe.menuItemName}</p>
                </div>
              </div>

              {/* Status toggle */}
              <div className="flex items-center justify-between">
                <label className="text-sm font-semibold text-slate-700">Status</label>
                <button
                  type="button"
                  onClick={() => setEditActive(v => !v)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${editActive ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                >
                  {editActive ? <><CheckCircle2 className="w-3.5 h-3.5" /> Active</> : <><XCircle className="w-3.5 h-3.5" /> Inactive</>}
                </button>
              </div>

              {/* Ingredients */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Ingredients (BOM)</label>
                <IngredientsEditor ingredients={editIngredients} onChange={setEditIngredients} allItems={allItems} />
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Notes <span className="font-normal text-slate-400">(optional)</span></label>
                <textarea
                  rows={2}
                  value={editNotes}
                  onChange={e => setEditNotes(e.target.value)}
                  className="w-full border rounded-lg px-3 py-2 text-sm resize-none outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t">
                <button type="button" onClick={() => setEditingRecipe(null)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg text-sm">Cancel</button>
                <button
                  type="submit"
                  disabled={updateMutation.isPending}
                  className="px-5 py-2 bg-amber-600 text-white rounded-lg text-sm font-semibold hover:bg-amber-700 disabled:opacity-50 transition-colors"
                >
                  {updateMutation.isPending ? 'Saving…' : 'Update Recipe'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
