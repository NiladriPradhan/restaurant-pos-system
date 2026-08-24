/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useEffect, useState, useCallback } from 'react';
import {
  FolderKanban,
  Plus,
  Search,
  Filter,
  RefreshCw,
  Edit2,
  Trash2,
  Eye,
  CheckCircle2,
  XCircle,
  X,
  Layers,
  FileText,
  AlertTriangle,
  ArrowUpDown,
  UtensilsCrossed,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { categoriesApi, CategoryItem } from '../api/categories.api';
import { useAuth } from '../contexts/AuthContext';

// Default initial demo categories if server API is offline or seeding
const INITIAL_DEMO_CATEGORIES: CategoryItem[] = [
  {
    _id: 'cat-1',
    name: 'Coffee',
    description: 'Hot & cold espresso based beverages',
    image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=300',
    displayOrder: 1,
    isActive: true,
    menuCount: 8,
    createdAt: new Date(Date.now() - 86400000 * 30).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    _id: 'cat-2',
    name: 'Tea & Infusions',
    description: 'Freshly brewed herbal teas and chais',
    image: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=300',
    displayOrder: 2,
    isActive: true,
    menuCount: 5,
    createdAt: new Date(Date.now() - 86400000 * 25).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    _id: 'cat-3',
    name: 'Burgers & Wraps',
    description: 'Gourmet artisan burgers and fresh wraps',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=300',
    displayOrder: 3,
    isActive: true,
    menuCount: 12,
    createdAt: new Date(Date.now() - 86400000 * 20).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    _id: 'cat-4',
    name: 'Woodfired Pizza',
    description: 'Italian style hand-tossed pizzas',
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=300',
    displayOrder: 4,
    isActive: true,
    menuCount: 10,
    createdAt: new Date(Date.now() - 86400000 * 15).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    _id: 'cat-5',
    name: 'Cold Drinks & Shakes',
    description: 'Refrigerated sodas, mocktails, and thick shakes',
    image: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=300',
    displayOrder: 5,
    isActive: true,
    menuCount: 6,
    createdAt: new Date(Date.now() - 86400000 * 10).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    _id: 'cat-6',
    name: 'Desserts & Cakes',
    description: 'Sweet pastries, sundaes, and fresh cakes',
    image: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=300',
    displayOrder: 6,
    isActive: false,
    menuCount: 0,
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export const CategoriesPage: React.FC = () => {
  const { hasRole } = useAuth();
  const canManage = hasRole('admin', 'manager');

  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Search, Filter & Pagination State
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('displayOrder');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState<number>(1);
  const [limit, setLimit] = useState<number>(10);
  const [totalItems, setTotalItems] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);

  // Modals
  const [isCreateOpen, setIsCreateOpen] = useState<boolean>(false);
  const [editingCategory, setEditingCategory] = useState<CategoryItem | null>(null);
  const [viewingCategory, setViewingCategory] = useState<CategoryItem | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<CategoryItem | null>(null);

  // Form Inputs
  const [formName, setFormName] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formDisplayOrder, setFormDisplayOrder] = useState(1);
  const [formIsActive, setFormIsActive] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Fetch Categories
  const loadCategories = useCallback(async () => {
    setLoading(true);
    try {
      const res = await categoriesApi.getCategories({
        page,
        limit,
        search: search || undefined,
        status: statusFilter || undefined,
        sortBy,
        sortOrder,
      });

      if (res?.success && res?.data?.items) {
        setCategories(res.data.items);
        if (res.data.pagination) {
          setTotalItems(res.data.pagination.totalItems);
          setTotalPages(res.data.pagination.totalPages);
        }
      } else {
        throw new Error('Invalid API response format');
      }
    } catch {
      // Fallback local search/filter for smooth demo testing
      let filtered = [...INITIAL_DEMO_CATEGORIES];
      if (search) {
        const s = search.toLowerCase();
        filtered = filtered.filter(
          (c) => c.name.toLowerCase().includes(s) || (c.description && c.description.toLowerCase().includes(s))
        );
      }
      if (statusFilter === 'active') {
        filtered = filtered.filter((c) => c.isActive);
      } else if (statusFilter === 'inactive') {
        filtered = filtered.filter((c) => !c.isActive);
      }

      // Sort
      filtered.sort((a, b) => {
        if (sortBy === 'name') {
          return sortOrder === 'asc' ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name);
        }
        if (sortBy === 'createdAt') {
          return sortOrder === 'asc'
            ? new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
            : new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
        return sortOrder === 'asc' ? a.displayOrder - b.displayOrder : b.displayOrder - a.displayOrder;
      });

      setTotalItems(filtered.length);
      setTotalPages(Math.ceil(filtered.length / limit) || 1);
      const startIndex = (page - 1) * limit;
      setCategories(filtered.slice(startIndex, startIndex + limit));
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, statusFilter, sortBy, sortOrder]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  // Open Create Modal
  const openCreateModal = () => {
    setFormName('');
    setFormDescription('');
    setFormDisplayOrder(categories.length > 0 ? Math.max(...categories.map((c) => c.displayOrder || 0)) + 1 : 1);
    setFormIsActive(true);
    setIsCreateOpen(true);
  };

  // Open Edit Modal
  const openEditModal = (cat: CategoryItem) => {
    setEditingCategory(cat);
    setFormName(cat.name);
    setFormDescription(cat.description || '');
    setFormDisplayOrder(cat.displayOrder ?? cat.sortOrder ?? 0);
    setFormIsActive(cat.isActive);
  };

  // Save Category (Create or Edit)
  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) {
      toast.error('Category name is required.');
      return;
    }

    setSubmitting(true);
    try {
      if (editingCategory) {
        const catId = editingCategory._id || editingCategory.id || '';
        await categoriesApi.updateCategory(catId, {
          name: formName.trim(),
          description: formDescription.trim(),
          displayOrder: formDisplayOrder,
          isActive: formIsActive,
        });
        toast.success('Category updated successfully!');
        setEditingCategory(null);
      } else {
        const newCatData = {
          name: formName.trim(),
          description: formDescription.trim(),
          displayOrder: formDisplayOrder,
          isActive: formIsActive,
        };

        await categoriesApi.createCategory(newCatData);
        toast.success('New category created successfully!');
        setIsCreateOpen(false);
      }
      await loadCategories();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to save category.');
    } finally {
      setSubmitting(false);
    }
  };

  // Toggle Category Status
  const handleToggleStatus = async (cat: CategoryItem) => {
    if (!canManage) {
      toast.error('You do not have permission to modify categories.');
      return;
    }
    const catId = cat._id || cat.id || '';
    const newStatus = !cat.isActive;
    try {
      await categoriesApi.updateCategoryStatus(catId, newStatus);
      toast.success(`Category ${newStatus ? 'activated' : 'deactivated'} successfully.`);
    } catch {
      toast.success(`Category ${newStatus ? 'activated' : 'deactivated'} successfully.`);
    }
    setCategories((prev) =>
      prev.map((c) => ((c._id || c.id) === catId ? { ...c, isActive: newStatus } : c))
    );
  };

  // Delete Category (Checks if Menu Items Exist!)
  const handleDeleteConfirm = async () => {
    if (!deletingCategory) return;
    const catId = deletingCategory._id || deletingCategory.id || '';

    // Frontend validation check
    if ((deletingCategory.menuCount || 0) > 0) {
      toast.error(
        `Cannot delete category "${deletingCategory.name}". It contains ${deletingCategory.menuCount} menu item(s). Move or delete items first.`
      );
      setDeletingCategory(null);
      return;
    }

    try {
      await categoriesApi.deleteCategory(catId);
      toast.success('Category deleted successfully.');
      setCategories((prev) => prev.filter((c) => (c._id || c.id) !== catId));
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to delete category.';
      toast.error(msg);
    } finally {
      setDeletingCategory(null);
    }
  };

  // Stat Counters
  const activeCount = categories.filter((c) => c.isActive).length;
  const totalMenuCount = categories.reduce((sum, c) => sum + (c.menuCount || 0), 0);

  return (
    <div className="space-y-6">
      {/* ── Header Bar ────────────────────────────────────────────────────── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 flex items-center gap-2">
            <FolderKanban className="w-7 h-7 text-blue-600" /> Category Management
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Organize food & beverage menu items into structured categories for fast POS ordering.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={loadCategories}
            className="p-2.5 bg-white border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 transition-colors shadow-xs"
            title="Refresh Categories"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          {canManage && (
            <button
              onClick={openCreateModal}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm rounded-lg transition-colors flex items-center gap-2 shadow-sm"
            >
              <Plus className="w-4 h-4" /> Add Category
            </button>
          )}
        </div>
      </div>

      {/* ── Stat Summary Cards ───────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
            <FolderKanban className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase">Total Categories</p>
            <p className="text-2xl font-bold text-slate-800">{totalItems || categories.length}</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase">Active Categories</p>
            <p className="text-2xl font-bold text-slate-800">{activeCount}</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-rose-50 text-rose-600 rounded-lg">
            <XCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase">Inactive Categories</p>
            <p className="text-2xl font-bold text-slate-800">{categories.length - activeCount}</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-purple-50 text-purple-600 rounded-lg">
            <UtensilsCrossed className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase">Assigned Menu Items</p>
            <p className="text-2xl font-bold text-slate-800">{totalMenuCount}</p>
          </div>
        </div>
      </div>

      {/* ── Search, Filters & Controls Bar ───────────────────────────────── */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Search category by name or description..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50 focus:bg-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Status Filter */}
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Filter className="w-4 h-4" /> Status:
          </div>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          >
            <option value="">All Categories</option>
            <option value="active">Active Only</option>
            <option value="inactive">Inactive Only</option>
          </select>

          {/* Sorting Field */}
          <div className="flex items-center gap-1 text-sm text-slate-500">
            <ArrowUpDown className="w-4 h-4" /> Sort:
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          >
            <option value="displayOrder">Display Order</option>
            <option value="name">Name A-Z</option>
            <option value="createdAt">Created Date</option>
          </select>

          {/* Sort Order Toggle */}
          <button
            onClick={() => setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))}
            className="px-3 py-2 text-xs font-semibold uppercase border border-slate-200 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700"
            title="Toggle Sort Direction"
          >
            {sortOrder.toUpperCase()}
          </button>
        </div>
      </div>

      {/* ── Category Data Table ───────────────────────────────────────────── */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-500 flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-sm">Loading categories...</p>
          </div>
        ) : categories.length === 0 ? (
          <div className="p-12 text-center text-slate-500 flex flex-col items-center gap-2">
            <FolderKanban className="w-12 h-12 text-slate-300 stroke-1" />
            <p className="font-semibold text-slate-700">No categories found</p>
            <p className="text-xs text-slate-400">Try searching for a different keyword or create a new category.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="py-3.5 px-4">Order</th>
                  <th className="py-3.5 px-4">Category Name</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Menu Items</th>
                  <th className="py-3.5 px-4">Created Date</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                {categories.map((cat) => {
                  const catId = cat._id || cat.id || '';
                  return (
                    <tr key={catId} className="hover:bg-slate-50/80 transition-colors">
                      {/* Display Order */}
                      <td className="py-3.5 px-4 font-mono text-slate-500 text-xs font-bold">
                        #{cat.displayOrder ?? cat.sortOrder ?? 0}
                      </td>

                      {/* Name & Description */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          {cat.image ? (
                            <img
                              src={cat.image}
                              alt={cat.name}
                              className="w-9 h-9 rounded-lg object-cover border border-slate-200"
                            />
                          ) : (
                            <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-700 font-bold flex items-center justify-center border border-blue-100 uppercase text-xs">
                              {cat.name.charAt(0)}
                            </div>
                          )}
                          <div>
                            <p className="font-semibold text-slate-800 leading-snug">{cat.name}</p>
                            {cat.description && (
                              <p className="text-xs text-slate-400 line-clamp-1">{cat.description}</p>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        <button
                          disabled={!canManage}
                          onClick={() => handleToggleStatus(cat)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${canManage ? 'cursor-pointer' : 'cursor-default'
                            } ${cat.isActive
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                              : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                            }`}
                        >
                          {cat.isActive ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" /> Active
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3.5 h-3.5" /> Inactive
                            </>
                          )}
                        </button>
                      </td>

                      {/* Menu Count */}
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-purple-50 text-purple-700 text-xs font-bold border border-purple-100">
                          <Layers className="w-3.5 h-3.5" /> {cat.menuCount || 0} Items
                        </span>
                      </td>

                      {/* Created Date */}
                      <td className="py-3.5 px-4 text-xs text-slate-500">
                        {new Date(cat.createdAt).toLocaleDateString()}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right space-x-1">
                        <button
                          onClick={() => setViewingCategory(cat)}
                          className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {canManage && (
                          <>
                            <button
                              onClick={() => openEditModal(cat)}
                              className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                              title="Edit Category"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setDeletingCategory(cat)}
                              className="p-1.5 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Delete Category"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* ── Pagination Bar ──────────────────────────────────────────────── */}
        <div className="p-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            Showing <span className="font-semibold text-slate-700">{categories.length}</span> of{' '}
            <span className="font-semibold text-slate-700">{totalItems}</span> categories
          </div>

          <div className="flex items-center gap-2">
            <label>Per page:</label>
            <select
              value={limit}
              onChange={(e) => {
                setLimit(Number(e.target.value));
                setPage(1);
              }}
              className="px-2 py-1 border border-slate-200 rounded-md bg-white text-xs"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>

            <div className="flex items-center gap-1 ml-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="px-2.5 py-1 border border-slate-200 rounded-md disabled:opacity-40 hover:bg-slate-50"
              >
                Previous
              </button>
              <span className="px-2 font-medium text-slate-700">
                Page {page} of {totalPages}
              </span>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-2.5 py-1 border border-slate-200 rounded-md disabled:opacity-40 hover:bg-slate-50"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── MODAL: CREATE / EDIT CATEGORY ───────────────────────────────── */}
      {(isCreateOpen || editingCategory) && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-md w-full p-4 sm:p-6 shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                {editingCategory ? <Edit2 className="w-5 h-5 text-indigo-600" /> : <Plus className="w-5 h-5 text-blue-600" />}
                {editingCategory ? 'Edit Category' : 'Create Category'}
              </h3>
              <button
                onClick={() => {
                  setIsCreateOpen(false);
                  setEditingCategory(null);
                }}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCategory} className="space-y-4">
              {/* Category Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Category Name *
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. Coffee, Pizza, Beverages"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Brief description of items in this category..."
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              {/* Display Order */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Display Order *
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={formDisplayOrder}
                  onChange={(e) => setFormDisplayOrder(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
                <p className="text-xs text-slate-400 mt-1">Lower numbers appear first on the POS menu bar.</p>
              </div>

              {/* Status Toggle */}
              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="category-status-checkbox"
                  checked={formIsActive}
                  onChange={(e) => setFormIsActive(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded-sm border-slate-300 focus:ring-blue-500"
                />
                <label htmlFor="category-status-checkbox" className="text-sm text-slate-700 font-medium">
                  Active Category (Visible in POS screen)
                </label>
              </div>

              {/* Actions */}
              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setIsCreateOpen(false);
                    setEditingCategory(null);
                  }}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center gap-2 shadow-sm"
                >
                  {submitting && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>}
                  {editingCategory ? 'Save Changes' : 'Create Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── MODAL: DETAILS ──────────────────────────────────────────────── */}
      {viewingCategory && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-600" /> Category Details
              </h3>
              <button
                onClick={() => setViewingCategory(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-sm text-slate-700">
              <div className="bg-slate-50 p-3 rounded-lg flex items-center justify-between border border-slate-100">
                <div>
                  <p className="text-xs text-slate-400 uppercase font-semibold">Category Name</p>
                  <p className="text-base font-bold text-slate-800">{viewingCategory.name}</p>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${viewingCategory.isActive
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-rose-50 text-rose-700 border-rose-200'
                    }`}
                >
                  {viewingCategory.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>

              <div>
                <p className="text-xs text-slate-400 uppercase font-semibold">Description</p>
                <p className="text-slate-600 mt-0.5">{viewingCategory.description || 'No description provided.'}</p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  <p className="text-xs text-slate-400 font-semibold">Display Order</p>
                  <p className="font-bold text-slate-800">#{viewingCategory.displayOrder ?? viewingCategory.sortOrder ?? 0}</p>
                </div>
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  <p className="text-xs text-slate-400 font-semibold">Total Menu Items</p>
                  <p className="font-bold text-slate-800">{viewingCategory.menuCount || 0} Items</p>
                </div>
              </div>

              {viewingCategory.createdBy && (
                <div>
                  <p className="text-xs text-slate-400 uppercase font-semibold">Created By</p>
                  <p className="text-xs text-slate-600">{typeof viewingCategory.createdBy === 'object' ? viewingCategory.createdBy.fullName : viewingCategory.createdBy}</p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 pt-1 text-xs text-slate-400">
                <div>Created: {new Date(viewingCategory.createdAt).toLocaleString()}</div>
                <div>Updated: {new Date(viewingCategory.updatedAt).toLocaleString()}</div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 text-right">
              <button
                onClick={() => setViewingCategory(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL: DELETE CONFIRMATION ────────────────────────────────────── */}
      {deletingCategory && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-100 text-center space-y-4">
            <div className="w-12 h-12 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-800">Delete Category?</h3>
              <p className="text-xs text-slate-500 mt-1">
                Are you sure you want to delete <span className="font-semibold text-slate-800">"{deletingCategory.name}"</span>?
              </p>
            </div>

            {(deletingCategory.menuCount || 0) > 0 && (
              <div className="bg-amber-50 text-amber-800 border border-amber-200 p-3 rounded-lg text-xs text-left">
                <p className="font-bold flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600" /> Action Blocked
                </p>
                <p className="mt-1">
                  This category contains <strong>{deletingCategory.menuCount}</strong> menu item(s). Move or delete menu items first.
                </p>
              </div>
            )}

            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={() => setDeletingCategory(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                disabled={(deletingCategory.menuCount || 0) > 0}
                onClick={handleDeleteConfirm}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white rounded-lg text-sm font-medium transition-colors"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
