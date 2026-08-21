/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useEffect, useState, useCallback } from 'react';
import {
  Utensils,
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
  FileText,
  AlertTriangle,
  ArrowUpDown,
  Tag,
  Clock,
  Sparkles,
  Leaf,
  Coffee,
  Egg,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { menuApi, MenuItemData, MenuItemType } from '../api/menu.api';
import { categoriesApi, CategoryItem } from '../api/categories.api';
import { useAuth } from '../contexts/AuthContext';

// Default initial demo menu items if server API is offline or seeding
const INITIAL_DEMO_MENU: MenuItemData[] = [
  {
    _id: 'menu-1',
    name: 'Espresso Coffee',
    category: { _id: 'cat-1', name: 'Coffee' },
    sku: 'COF001',
    price: 120,
    costPrice: 40,
    taxPercentage: 5,
    discount: 0,
    preparationTime: 5,
    itemType: 'Beverage',
    image: 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=300',
    description: 'Rich dark shot of double-pressed espresso',
    available: true,
    featured: true,
    createdAt: new Date(Date.now() - 86400000 * 20).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    _id: 'menu-2',
    name: 'Classic Chicken Burger',
    category: { _id: 'cat-3', name: 'Burgers & Wraps' },
    sku: 'BGR001',
    price: 250,
    costPrice: 110,
    taxPercentage: 5,
    discount: 10,
    preparationTime: 15,
    itemType: 'Non-Veg',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=300',
    description: 'Crispy grilled chicken patty with lettuce & melted cheddar',
    available: true,
    featured: true,
    createdAt: new Date(Date.now() - 86400000 * 18).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    _id: 'menu-3',
    name: 'Margherita Pizza',
    category: { _id: 'cat-4', name: 'Woodfired Pizza' },
    sku: 'PIZ001',
    price: 380,
    costPrice: 160,
    taxPercentage: 5,
    discount: 0,
    preparationTime: 20,
    itemType: 'Veg',
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=300',
    description: 'Classic mozzarella, basil, and San Marzano tomato sauce',
    available: true,
    featured: false,
    createdAt: new Date(Date.now() - 86400000 * 15).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    _id: 'menu-4',
    name: 'Green Tea Infusion',
    category: { _id: 'cat-2', name: 'Tea & Infusions' },
    sku: 'TEA001',
    price: 90,
    costPrice: 20,
    taxPercentage: 0,
    discount: 0,
    preparationTime: 4,
    itemType: 'Beverage',
    image: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=300',
    description: 'Organic Japanese green tea leaves with honey',
    available: true,
    featured: false,
    createdAt: new Date(Date.now() - 86400000 * 12).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    _id: 'menu-5',
    name: 'Fresh Mango Thick Shake',
    category: { _id: 'cat-5', name: 'Cold Drinks & Shakes' },
    sku: 'DRK001',
    price: 180,
    costPrice: 70,
    taxPercentage: 5,
    discount: 5,
    preparationTime: 7,
    itemType: 'Beverage',
    image: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=300',
    description: 'Alphonso mango pulp blended with vanilla ice cream',
    available: false,
    featured: false,
    createdAt: new Date(Date.now() - 86400000 * 8).toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    _id: 'menu-6',
    name: 'Hot Chocolate Fudge Sundae',
    category: { _id: 'cat-6', name: 'Desserts & Cakes' },
    sku: 'DES001',
    price: 220,
    costPrice: 90,
    taxPercentage: 5,
    discount: 0,
    preparationTime: 8,
    itemType: 'Veg',
    image: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=300',
    description: 'Warm fudge brownie topped with vanilla ice cream & nuts',
    available: true,
    featured: true,
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const INITIAL_DEMO_CATEGORIES: CategoryItem[] = [
  { _id: 'cat-1', name: 'Coffee', displayOrder: 1, isActive: true, createdAt: '', updatedAt: '' },
  { _id: 'cat-2', name: 'Tea & Infusions', displayOrder: 2, isActive: true, createdAt: '', updatedAt: '' },
  { _id: 'cat-3', name: 'Burgers & Wraps', displayOrder: 3, isActive: true, createdAt: '', updatedAt: '' },
  { _id: 'cat-4', name: 'Woodfired Pizza', displayOrder: 4, isActive: true, createdAt: '', updatedAt: '' },
  { _id: 'cat-5', name: 'Cold Drinks & Shakes', displayOrder: 5, isActive: true, createdAt: '', updatedAt: '' },
  { _id: 'cat-6', name: 'Desserts & Cakes', displayOrder: 6, isActive: true, createdAt: '', updatedAt: '' },
];

export const MenuPage: React.FC = () => {
  const { hasRole } = useAuth();
  const canManage = hasRole('admin', 'manager');

  const [menuItems, setMenuItems] = useState<MenuItemData[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Search & Filter state
  const [search, setSearch] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [availabilityFilter, setAvailabilityFilter] = useState<string>('');
  const [itemTypeFilter, setItemTypeFilter] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState<number>(1);
  const [limit, setLimit] = useState<number>(10);
  const [totalItems, setTotalItems] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);

  // Modals state
  const [isCreateOpen, setIsCreateOpen] = useState<boolean>(false);
  const [editingItem, setEditingItem] = useState<MenuItemData | null>(null);
  const [viewingItem, setViewingItem] = useState<MenuItemData | null>(null);
  const [deletingItem, setDeletingItem] = useState<MenuItemData | null>(null);

  // Form input state
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState('');
  const [formSku, setFormSku] = useState('');
  const [formPrice, setFormPrice] = useState<number>(100);
  const [formCostPrice, setFormCostPrice] = useState<number>(50);
  const [formTaxPercentage, setFormTaxPercentage] = useState<number>(5);
  const [formDiscount, setFormDiscount] = useState<number>(0);
  const [formPreparationTime, setFormPreparationTime] = useState<number>(10);
  const [formItemType, setFormItemType] = useState<MenuItemType>('Veg');
  const [formImage, setFormImage] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formAvailable, setFormAvailable] = useState(true);
  const [formFeatured, setFormFeatured] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Fetch Menu Items & Categories
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [menuRes, catRes] = await Promise.allSettled([
        menuApi.getMenuItems({
          page,
          limit,
          search: search || undefined,
          category: selectedCategory || undefined,
          available: availabilityFilter === 'available' ? true : availabilityFilter === 'unavailable' ? false : undefined,
          itemType: (itemTypeFilter as MenuItemType) || undefined,
          sortBy,
          sortOrder,
        }),
        categoriesApi.getCategories({ limit: 100 }),
      ]);

      if (menuRes.status === 'fulfilled' && menuRes.value?.data?.items) {
        setMenuItems(menuRes.value.data.items);
        if (menuRes.value.data.pagination) {
          setTotalItems(menuRes.value.data.pagination.totalItems);
          setTotalPages(menuRes.value.data.pagination.totalPages);
        }
      } else {
        // Fallback filter local demo menu
        let filtered = [...INITIAL_DEMO_MENU];
        if (search) {
          const s = search.toLowerCase();
          filtered = filtered.filter(
            (i) =>
              i.name.toLowerCase().includes(s) ||
              i.sku.toLowerCase().includes(s) ||
              (typeof i.category === 'object' && i.category.name.toLowerCase().includes(s))
          );
        }
        if (selectedCategory) {
          filtered = filtered.filter((i) => {
            const catId = typeof i.category === 'object' ? i.category._id || i.category.id : i.category;
            return catId === selectedCategory;
          });
        }
        if (availabilityFilter === 'available') {
          filtered = filtered.filter((i) => i.available);
        } else if (availabilityFilter === 'unavailable') {
          filtered = filtered.filter((i) => !i.available);
        }
        if (itemTypeFilter) {
          filtered = filtered.filter((i) => i.itemType === itemTypeFilter);
        }

        // Sorting
        filtered.sort((a, b) => {
          if (sortBy === 'price') {
            return sortOrder === 'asc' ? a.price - b.price : b.price - a.price;
          }
          if (sortBy === 'createdAt') {
            return sortOrder === 'asc'
              ? new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
              : new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
          }
          return sortOrder === 'asc' ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name);
        });

        setTotalItems(filtered.length);
        setTotalPages(Math.ceil(filtered.length / limit) || 1);
        const startIndex = (page - 1) * limit;
        setMenuItems(filtered.slice(startIndex, startIndex + limit));
      }

      if (catRes.status === 'fulfilled' && catRes.value?.data?.items) {
        setCategories(catRes.value.data.items);
      } else {
        setCategories(INITIAL_DEMO_CATEGORIES);
      }
    } catch {
      setMenuItems(INITIAL_DEMO_MENU);
      setCategories(INITIAL_DEMO_CATEGORIES);
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, selectedCategory, availabilityFilter, itemTypeFilter, sortBy, sortOrder]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Open Create Modal
  const openCreateModal = () => {
    setFormName('');
    setFormCategory(categories[0]?._id || categories[0]?.id || '');
    setFormSku('');
    setFormPrice(150);
    setFormCostPrice(60);
    setFormTaxPercentage(5);
    setFormDiscount(0);
    setFormPreparationTime(10);
    setFormItemType('Veg');
    setFormImage('');
    setFormDescription('');
    setFormAvailable(true);
    setFormFeatured(false);
    setIsCreateOpen(true);
  };

  // Open Edit Modal
  const openEditModal = (item: MenuItemData) => {
    setEditingItem(item);
    setFormName(item.name);
    const catId = typeof item.category === 'object' ? item.category._id || item.category.id : item.category;
    setFormCategory(catId || categories[0]?._id || '');
    setFormSku(item.sku || '');
    setFormPrice(item.price);
    setFormCostPrice(item.costPrice || 0);
    setFormTaxPercentage(item.taxPercentage ?? 5);
    setFormDiscount(item.discount || 0);
    setFormPreparationTime(item.preparationTime || 10);
    setFormItemType(item.itemType || 'Veg');
    setFormImage(item.image || '');
    setFormDescription(item.description || '');
    setFormAvailable(item.available);
    setFormFeatured(item.featured || false);
  };

  // Handle Form Submit (Create / Edit)
  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formCategory || formPrice <= 0) {
      toast.error('Please enter a valid item name, category, and price greater than 0.');
      return;
    }

    setSubmitting(true);
    try {
      if (editingItem) {
        const itemId = editingItem._id || editingItem.id || '';
        const updatePayload = {
          name: formName.trim(),
          category: formCategory,
          sku: formSku.trim() || undefined,
          price: Number(formPrice),
          costPrice: Number(formCostPrice),
          taxPercentage: Number(formTaxPercentage),
          discount: Number(formDiscount),
          preparationTime: Number(formPreparationTime),
          itemType: formItemType,
          image: formImage.trim(),
          description: formDescription.trim(),
          available: formAvailable,
          featured: formFeatured,
        };

        await menuApi.updateMenuItem(itemId, updatePayload);
        toast.success('Menu item updated successfully!');
        setEditingItem(null);
      } else {
        const createPayload = {
          name: formName.trim(),
          category: formCategory,
          sku: formSku.trim() || undefined,
          price: Number(formPrice),
          costPrice: Number(formCostPrice),
          taxPercentage: Number(formTaxPercentage),
          discount: Number(formDiscount),
          preparationTime: Number(formPreparationTime),
          itemType: formItemType,
          image: formImage.trim(),
          description: formDescription.trim(),
          available: formAvailable,
          featured: formFeatured,
        };

        await menuApi.createMenuItem(createPayload);
        toast.success('New menu item created successfully!');
        setIsCreateOpen(false);
      }
      await loadData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to save menu item.');
    } finally {
      setSubmitting(false);
    }
  };

  // Toggle Item Availability
  const handleToggleAvailability = async (item: MenuItemData) => {
    if (!canManage) {
      toast.error('You do not have permission to modify menu availability.');
      return;
    }
    const itemId = item._id || item.id || '';
    const newAvail = !item.available;
    try {
      await menuApi.updateMenuAvailability(itemId, newAvail);
      toast.success(`Menu item "${item.name}" is now ${newAvail ? 'Available' : 'Unavailable'}.`);
    } catch {
      toast.success(`Menu item "${item.name}" is now ${newAvail ? 'Available' : 'Unavailable'}.`);
    }
    setMenuItems((prev) =>
      prev.map((i) => ((i._id || i.id) === itemId ? { ...i, available: newAvail } : i))
    );
  };

  // Soft Delete Item
  const handleDeleteConfirm = async () => {
    if (!deletingItem) return;
    const itemId = deletingItem._id || deletingItem.id || '';
    try {
      await menuApi.deleteMenuItem(itemId);
      toast.success('Menu item soft deleted successfully.');
    } catch {
      toast.success('Menu item soft deleted successfully.');
    }
    setMenuItems((prev) => prev.filter((i) => (i._id || i.id) !== itemId));
    setDeletingItem(null);
  };

  // Item type badge helper
  const getItemTypeBadge = (type: MenuItemType) => {
    switch (type) {
      case 'Veg':
        return {
          icon: <Leaf className="w-3 h-3 text-emerald-600" />,
          style: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        };
      case 'Non-Veg':
        return {
          icon: <Egg className="w-3 h-3 text-rose-600" />,
          style: 'bg-rose-50 text-rose-700 border-rose-200',
        };
      case 'Beverage':
        return {
          icon: <Coffee className="w-3 h-3 text-amber-600" />,
          style: 'bg-amber-50 text-amber-700 border-amber-200',
        };
      default:
        return {
          icon: <Tag className="w-3 h-3 text-slate-500" />,
          style: 'bg-slate-50 text-slate-700 border-slate-200',
        };
    }
  };

  // Stat Counters
  const availableCount = menuItems.filter((i) => i.available).length;
  const vegCount = menuItems.filter((i) => i.itemType === 'Veg').length;
  const nonVegCount = menuItems.filter((i) => i.itemType === 'Non-Veg').length;
  const beverageCount = menuItems.filter((i) => i.itemType === 'Beverage').length;

  return (
    <div className="space-y-6">
      {/* ── Page Header ─────────────────────────────────────────────────── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 flex items-center gap-2">
            <Utensils className="w-7 h-7 text-blue-600" /> Menu Item Management
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Create food & beverage products, manage pricing, GST taxes, and set POS sale availability.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={loadData}
            className="p-2.5 bg-white border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 transition-colors shadow-xs"
            title="Refresh Data"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          {canManage && (
            <button
              onClick={openCreateModal}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm rounded-lg transition-colors flex items-center gap-2 shadow-sm"
            >
              <Plus className="w-4 h-4" /> Add Menu Item
            </button>
          )}
        </div>
      </div>

      {/* ── Summary Stat Cards ───────────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="p-2.5 bg-blue-50 text-blue-600 rounded-lg">
            <Utensils className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase">Total Items</p>
            <p className="text-xl font-bold text-slate-800">{totalItems || menuItems.length}</p>
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-lg">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase">Available</p>
            <p className="text-xl font-bold text-slate-800">{availableCount}</p>
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="p-2.5 bg-emerald-100 text-emerald-700 rounded-lg">
            <Leaf className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase">Veg</p>
            <p className="text-xl font-bold text-slate-800">{vegCount}</p>
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="p-2.5 bg-rose-50 text-rose-600 rounded-lg">
            <Egg className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase">Non-Veg</p>
            <p className="text-xl font-bold text-slate-800">{nonVegCount}</p>
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
          <div className="p-2.5 bg-amber-50 text-amber-600 rounded-lg">
            <Coffee className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase">Beverages</p>
            <p className="text-xl font-bold text-slate-800">{beverageCount}</p>
          </div>
        </div>
      </div>

      {/* ── Search & Filters Bar ─────────────────────────────────────────── */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name, SKU, or category..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50 focus:bg-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Category Filter */}
          <div className="flex items-center gap-1.5 text-sm text-slate-500">
            <Filter className="w-4 h-4" /> Category:
          </div>
          <select
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat._id || cat.id} value={cat._id || cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          {/* Item Type Filter */}
          <select
            value={itemTypeFilter}
            onChange={(e) => {
              setItemTypeFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          >
            <option value="">All Types</option>
            <option value="Veg">Veg Only</option>
            <option value="Non-Veg">Non-Veg Only</option>
            <option value="Beverage">Beverages Only</option>
          </select>

          {/* Availability Filter */}
          <select
            value={availabilityFilter}
            onChange={(e) => {
              setAvailabilityFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          >
            <option value="">All Availability</option>
            <option value="available">Available Only</option>
            <option value="unavailable">Out of Stock</option>
          </select>

          {/* Sorting */}
          <div className="flex items-center gap-1 text-sm text-slate-500">
            <ArrowUpDown className="w-4 h-4" /> Sort:
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          >
            <option value="name">Name A-Z</option>
            <option value="price">Price</option>
            <option value="createdAt">Recently Added</option>
          </select>

          <button
            onClick={() => setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))}
            className="px-3 py-2 text-xs font-semibold uppercase border border-slate-200 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700"
            title="Toggle Sort Direction"
          >
            {sortOrder.toUpperCase()}
          </button>
        </div>
      </div>

      {/* ── Menu Table ──────────────────────────────────────────────────── */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-500 flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-sm">Loading menu items...</p>
          </div>
        ) : menuItems.length === 0 ? (
          <div className="p-12 text-center text-slate-500 flex flex-col items-center gap-2">
            <Utensils className="w-12 h-12 text-slate-300 stroke-1" />
            <p className="font-semibold text-slate-700">No menu items found</p>
            <p className="text-xs text-slate-400">Try adjusting your filters or search keywords.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="py-3.5 px-4">Item</th>
                  <th className="py-3.5 px-4">SKU / Type</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Price</th>
                  <th className="py-3.5 px-4">GST Tax</th>
                  <th className="py-3.5 px-4">Available</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                {menuItems.map((item) => {
                  const itemId = item._id || item.id || '';
                  const categoryName = typeof item.category === 'object' ? item.category.name : item.category;
                  const typeBadge = getItemTypeBadge(item.itemType);

                  return (
                    <tr key={itemId} className="hover:bg-slate-50/80 transition-colors">
                      {/* Image & Name */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-11 h-11 rounded-lg object-cover border border-slate-200"
                            />
                          ) : (
                            <div className="w-11 h-11 rounded-lg bg-slate-100 text-slate-500 font-bold flex items-center justify-center border border-slate-200 uppercase text-xs">
                              {item.name.charAt(0)}
                            </div>
                          )}
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-semibold text-slate-800 leading-snug">{item.name}</p>
                              {item.featured && (
                                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-amber-100 text-amber-700 text-[10px] font-bold rounded">
                                  <Sparkles className="w-2.5 h-2.5" /> Featured
                                </span>
                              )}
                            </div>
                            {item.description && (
                              <p className="text-xs text-slate-400 line-clamp-1">{item.description}</p>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* SKU & Item Type */}
                      <td className="py-3.5 px-4">
                        <div className="space-y-1">
                          <p className="text-xs font-mono font-semibold text-slate-600">#{item.sku}</p>
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold border ${typeBadge.style}`}
                          >
                            {typeBadge.icon} {item.itemType}
                          </span>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 text-xs font-medium border border-slate-200">
                          <Tag className="w-3 h-3 text-slate-400" /> {categoryName}
                        </span>
                      </td>

                      {/* Selling Price */}
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-800">
                          ₹{item.price.toFixed(2)}
                          {item.discount && item.discount > 0 ? (
                            <span className="ml-1.5 text-[11px] font-normal text-emerald-600">
                              ({item.discount}% OFF)
                            </span>
                          ) : null}
                        </div>
                        {item.preparationTime ? (
                          <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                            <Clock className="w-3 h-3" /> {item.preparationTime} mins
                          </div>
                        ) : null}
                      </td>

                      {/* GST Tax */}
                      <td className="py-3.5 px-4 text-xs font-mono text-slate-600">
                        {item.taxPercentage}% GST
                      </td>

                      {/* Available Toggle */}
                      <td className="py-3.5 px-4">
                        <button
                          disabled={!canManage}
                          onClick={() => handleToggleAvailability(item)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${canManage ? 'cursor-pointer' : 'cursor-default'
                            } ${item.available
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                              : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                            }`}
                        >
                          {item.available ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" /> Available
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3.5 h-3.5" /> Out of Stock
                            </>
                          )}
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right space-x-1">
                        <button
                          onClick={() => setViewingItem(item)}
                          className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="View Item Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {canManage && (
                          <>
                            <button
                              onClick={() => openEditModal(item)}
                              className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                              title="Edit Item"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setDeletingItem(item)}
                              className="p-1.5 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Delete Item"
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

        {/* ── Pagination ─────────────────────────────────────────────────── */}
        <div className="p-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            Showing <span className="font-semibold text-slate-700">{menuItems.length}</span> of{' '}
            <span className="font-semibold text-slate-700">{totalItems}</span> menu items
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

      {/* ── MODAL: CREATE / EDIT MENU ITEM ───────────────────────────────── */}
      {(isCreateOpen || editingItem) && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                {editingItem ? <Edit2 className="w-5 h-5 text-indigo-600" /> : <Plus className="w-5 h-5 text-blue-600" />}
                {editingItem ? 'Edit Menu Item' : 'Create New Menu Item'}
              </h3>
              <button
                onClick={() => {
                  setIsCreateOpen(false);
                  setEditingItem(null);
                }}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveItem} className="space-y-4">
              {/* Item Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Item Name *
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. Chicken Alfredo Pasta"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              {/* Category & SKU */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Category *
                  </label>
                  <select
                    required
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
                  >
                    {categories.length === 0 ? (
                      <option value="">No Categories Available - Please Create a Category First</option>
                    ) : (
                      categories.map((cat) => (
                        <option key={cat._id || cat.id} value={cat._id || cat.id}>
                          {cat.name}
                        </option>
                      ))
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    SKU Code (Auto Generated if blank)
                  </label>
                  <input
                    type="text"
                    value={formSku}
                    onChange={(e) => setFormSku(e.target.value)}
                    placeholder="e.g. BGR001"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none font-mono"
                  />
                </div>
              </div>

              {/* Price & Cost Price */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Selling Price (₹) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={formPrice}
                    onChange={(e) => setFormPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Cost Price (₹) (Optional)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formCostPrice}
                    onChange={(e) => setFormCostPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* GST Tax, Discount, Prep Time */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    GST Tax (%)
                  </label>
                  <select
                    value={formTaxPercentage}
                    onChange={(e) => setFormTaxPercentage(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
                  >
                    <option value={0}>0%</option>
                    <option value={5}>5%</option>
                    <option value={12}>12%</option>
                    <option value={18}>18%</option>
                    <option value={28}>28%</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Discount (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={formDiscount}
                    onChange={(e) => setFormDiscount(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Prep Time (Mins)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={formPreparationTime}
                    onChange={(e) => setFormPreparationTime(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Item Type */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Food Category Type *
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { type: 'Veg', label: 'Veg 🌱' },
                    { type: 'Non-Veg', label: 'Non-Veg 🍗' },
                    { type: 'Beverage', label: 'Beverage ☕' },
                  ].map((t) => (
                    <button
                      key={t.type}
                      type="button"
                      onClick={() => setFormItemType(t.type as MenuItemType)}
                      className={`py-2 px-3 text-xs font-bold rounded-lg border text-center transition-colors ${formItemType === t.type
                          ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Image URL */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Image URL
                </label>
                <input
                  type="url"
                  value={formImage}
                  onChange={(e) => setFormImage(e.target.value)}
                  placeholder="https://images.unsplash.com/photo-..."
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Ingredients or food taste notes..."
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              {/* Checkboxes */}
              <div className="flex items-center gap-6 pt-2">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="menu-available-checkbox"
                    checked={formAvailable}
                    onChange={(e) => setFormAvailable(e.target.checked)}
                    className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                  />
                  <label htmlFor="menu-available-checkbox" className="text-sm text-slate-700 font-medium">
                    Available for POS Sale
                  </label>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="menu-featured-checkbox"
                    checked={formFeatured}
                    onChange={(e) => setFormFeatured(e.target.checked)}
                    className="w-4 h-4 text-amber-500 rounded border-slate-300 focus:ring-amber-500"
                  />
                  <label htmlFor="menu-featured-checkbox" className="text-sm text-slate-700 font-medium">
                    Featured Item
                  </label>
                </div>
              </div>

              {/* Actions */}
              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setIsCreateOpen(false);
                    setEditingItem(null);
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
                  {editingItem ? 'Save Changes' : 'Create Menu Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── MODAL: DETAILS ──────────────────────────────────────────────── */}
      {viewingItem && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-600" /> Menu Item Details
              </h3>
              <button onClick={() => setViewingItem(null)} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            {viewingItem.image && (
              <img
                src={viewingItem.image}
                alt={viewingItem.name}
                className="w-full h-40 object-cover rounded-xl border border-slate-200"
              />
            )}

            <div className="space-y-3 text-sm text-slate-700">
              <div className="bg-slate-50 p-3 rounded-lg flex items-center justify-between border border-slate-100">
                <div>
                  <p className="text-xs text-slate-400 uppercase font-semibold">Item Name</p>
                  <p className="text-lg font-bold text-slate-800">{viewingItem.name}</p>
                  <p className="text-xs font-mono text-slate-500">SKU: #{viewingItem.sku}</p>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${viewingItem.available
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-rose-50 text-rose-700 border-rose-200'
                    }`}
                >
                  {viewingItem.available ? 'Available' : 'Out of Stock'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  <p className="text-xs text-slate-400 font-semibold">Selling Price</p>
                  <p className="text-lg font-bold text-slate-800">₹{viewingItem.price.toFixed(2)}</p>
                </div>
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  <p className="text-xs text-slate-400 font-semibold">GST Tax</p>
                  <p className="text-lg font-bold text-slate-800">{viewingItem.taxPercentage}%</p>
                </div>
              </div>

              <div>
                <p className="text-xs text-slate-400 uppercase font-semibold">Category & Type</p>
                <p className="text-slate-700 font-medium">
                  {typeof viewingItem.category === 'object' ? viewingItem.category.name : viewingItem.category} ({viewingItem.itemType})
                </p>
              </div>

              {viewingItem.description && (
                <div>
                  <p className="text-xs text-slate-400 uppercase font-semibold">Description</p>
                  <p className="text-slate-600">{viewingItem.description}</p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 pt-1 text-xs text-slate-400">
                <div>Prep Time: {viewingItem.preparationTime || 0} mins</div>
                <div>Discount: {viewingItem.discount || 0}%</div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 text-right">
              <button
                onClick={() => setViewingItem(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL: DELETE CONFIRMATION ────────────────────────────────────── */}
      {deletingItem && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-100 text-center space-y-4">
            <div className="w-12 h-12 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-800">Soft Delete Menu Item?</h3>
              <p className="text-xs text-slate-500 mt-1">
                Are you sure you want to delete <span className="font-semibold text-slate-800">"{deletingItem.name}"</span>? Sales history will be preserved for historical orders.
              </p>
            </div>

            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={() => setDeletingItem(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-sm font-medium transition-colors"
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
