/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { Search, X, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

import { useAuth } from '../contexts/AuthContext';
import { categoriesApi } from '../api/categories.api';
import { menuApi } from '../api/menu.api';
import { ordersApi } from '../api/orders.api';

import type { CategoryItem } from '../api/categories.api';
import type { MenuItemData as MenuItem } from '../api/menu.api';
import type { DiscountPayload } from '../api/orders.api';
import type { Customer } from '@restaurant-pos/types';

import { POSHeader } from '../components/pos/POSHeader';
import { CustomerSelector } from '../components/pos/CustomerSelector';
import { CategoryBar } from '../components/pos/CategoryBar';
import { MenuGrid } from '../components/pos/MenuGrid';
import { CartList, type CartItemState } from '../components/pos/CartList';
import { OrderSummary } from '../components/pos/OrderSummary';
import { OrderSuccessModal } from '../components/pos/OrderSuccessModal';
import { PaymentDialog } from '../components/pos/PaymentDialog';
import { PaymentSuccessModal } from '../components/pos/PaymentSuccessModal';
// ─── Types ────────────────────────────────────────────────────────────────────

interface ComputedTotals {
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  grandTotal: number;
}

interface SubmittedOrder {
  orderId: string;
  orderNumber: string;
  invoiceNumber: string;
  customerName?: string;
  customerPhone?: string;
  items: { itemName: string; quantity: number; price: number; subtotal: number }[];
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  grandTotal: number;
  orderStatus: string;
  notes?: string;
  createdAt?: string;
}

// ─── POS Page ─────────────────────────────────────────────────────────────────

export const POSPage: React.FC = () => {
  const { user, hasPermission } = useAuth();

  // RBAC — who can create orders (cashier, waiter, admin, manager)
  const canCreateOrder =
    hasPermission('orders.create') ||
    ['admin', 'manager', 'cashier', 'waiter'].includes(user?.role?.toLowerCase() || '');
  const canPrintReceipt =
    hasPermission('receipts.print') ||
    ['admin', 'manager', 'cashier'].includes(user?.role?.toLowerCase() || '');
  const canReprintReceipt =
    hasPermission('receipts.reprint') ||
    ['admin', 'manager', 'cashier'].includes(user?.role?.toLowerCase() || '');

  // ── Category & Menu State ──────────────────────────────────────────────────
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loadingMenu, setLoadingMenu] = useState<boolean>(true);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [debouncedSearch, setDebouncedSearch] = useState<string>('');

  // ── Cart State ─────────────────────────────────────────────────────────────
  const [cartItems, setCartItems] = useState<CartItemState[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [discount, setDiscount] = useState<DiscountPayload | undefined>(undefined);
  const [notes, setNotes] = useState<string>('');

  // ── Order State ────────────────────────────────────────────────────────────
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [submittedOrder, setSubmittedOrder] = useState<SubmittedOrder | null>(null);
  // Payment dialog state
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [paymentOrderId, setPaymentOrderId] = useState<string>('');
  const [paymentGrandTotal, setPaymentGrandTotal] = useState<number>(0);
  const [paymentSuccess, setPaymentSuccess] = useState<{
    orderId: string;
    orderNumber: string;
    invoiceNumber: string;
    grandTotal: number;
    paymentMethod?: string;
  } | null>(null);

  // ── Debounced Search ───────────────────────────────────────────────────────
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchQuery), 300);
    return () => clearTimeout(t);
  }, [searchQuery]);

  // ── Load Categories ────────────────────────────────────────────────────────
  useEffect(() => {
    categoriesApi
      .getCategories({ isActive: true, limit: 50 })
      .then((res) => {
        if (res?.success && Array.isArray(res.data?.items)) {
          setCategories(res.data.items);
        } else if (Array.isArray(res.data)) {
          setCategories(res.data);
        }
      })
      .catch(() => {
        // silent — we can still search by name
      });
  }, []);

  // ── Load Menu Items ────────────────────────────────────────────────────────
  const loadMenuItems = useCallback(async () => {
    setLoadingMenu(true);
    try {
      const params: Record<string, any> = { limit: 100 };
      if (selectedCategoryId !== 'all') params.category = selectedCategoryId;
      if (debouncedSearch) params.search = debouncedSearch;

      const res = await menuApi.getMenuItems(params);
      if (res?.success && Array.isArray(res.data?.items)) {
        setMenuItems(res.data.items);
      } else if (Array.isArray(res.data)) {
        setMenuItems(res.data);
      } else {
        setMenuItems([]);
      }
    } catch {
      toast.error('Failed to load menu items.');
      setMenuItems([]);
    } finally {
      setLoadingMenu(false);
    }
  }, [selectedCategoryId, debouncedSearch]);

  useEffect(() => {
    loadMenuItems();
  }, [loadMenuItems]);

  // ── Computed Totals (local preview, server re-calculates on submit) ─────────
  const totals = useMemo<ComputedTotals>(() => {
    let subtotal = 0;
    let taxAmount = 0;

    for (const { menuItem, quantity } of cartItems) {
      const lineSubtotal = menuItem.price * quantity;
      const tax = (lineSubtotal * (menuItem.taxPercentage || 0)) / 100;
      subtotal += lineSubtotal;
      taxAmount += tax;
    }

    let discountAmount = 0;
    if (discount) {
      if (discount.type === 'percentage') {
        discountAmount = (subtotal * discount.value) / 100;
      } else {
        discountAmount = discount.value;
      }
      discountAmount = Math.min(discountAmount, subtotal);
    }

    // Tax adjusted for discount
    const taxableSubtotal = subtotal - discountAmount;
    const effectiveTaxRatio = subtotal > 0 ? taxableSubtotal / subtotal : 1;
    const finalTax = taxAmount * effectiveTaxRatio;

    return {
      subtotal: Number(subtotal.toFixed(2)),
      discountAmount: Number(discountAmount.toFixed(2)),
      taxAmount: Number(finalTax.toFixed(2)),
      grandTotal: Number((taxableSubtotal + finalTax).toFixed(2)),
    };
  }, [cartItems, discount]);

  // ── Cart Quantity Map (menuItemId → qty) for badge display on MenuGrid ──────
  const cartQuantities = useMemo(() => {
    const map: Record<string, number> = {};
    for (const { menuItem, quantity } of cartItems) {
      const id = menuItem._id || menuItem.id || '';
      map[id] = quantity;
    }
    return map;
  }, [cartItems]);

  // ── Cart Actions ───────────────────────────────────────────────────────────
  const handleAddToCart = useCallback((item: MenuItem) => {
    if (!item.available) {
      toast.error(`"${item.name}" is currently unavailable.`);
      return;
    }
    setCartItems((prev) => {
      const id = item._id || item.id || '';
      const existing = prev.find((c) => (c.menuItem._id || c.menuItem.id) === id);
      if (existing) {
        return prev.map((c) =>
          (c.menuItem._id || c.menuItem.id) === id ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [...prev, { menuItem: item, quantity: 1 }];
    });
  }, []);

  const handleUpdateQuantity = useCallback((menuItemId: string, newQty: number) => {
    if (newQty <= 0) {
      setCartItems((prev) =>
        prev.filter((c) => (c.menuItem._id || c.menuItem.id) !== menuItemId)
      );
    } else {
      setCartItems((prev) =>
        prev.map((c) =>
          (c.menuItem._id || c.menuItem.id) === menuItemId ? { ...c, quantity: newQty } : c
        )
      );
    }
  }, []);

  const handleRemoveItem = useCallback((menuItemId: string) => {
    setCartItems((prev) =>
      prev.filter((c) => (c.menuItem._id || c.menuItem.id) !== menuItemId)
    );
  }, []);

  const handleClearCart = useCallback(() => {
    setCartItems([]);
    setDiscount(undefined);
    setNotes('');
    setSelectedCustomer(null);
  }, []);

  // ── Submit Order ───────────────────────────────────────────────────────────
  const handleSubmitOrder = async () => {
    if (cartItems.length === 0) {
      toast.error('Cart is empty. Add at least one item before creating an order.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        customer: selectedCustomer ? selectedCustomer._id || selectedCustomer.id : undefined,
        items: cartItems.map((c) => ({
          menuItem: c.menuItem._id || c.menuItem.id || '',
          quantity: c.quantity,
        })),
        discount,
        paymentMethod: 'pending' as const,
        orderStatus: 'pending' as const,
        notes,
      };

      const res = await ordersApi.createOrder(payload);

      if (res?.success && res.data) {
        const order = res.data;
        const customer = order.customer as any;

        setSubmittedOrder({
          orderId: order._id,
          orderNumber: order.orderNumber,
          invoiceNumber: order.invoiceNumber,
          customerName: customer?.name || (selectedCustomer ? selectedCustomer.name : undefined),
          customerPhone: customer?.phone || (selectedCustomer ? selectedCustomer.phone : undefined),
          items: order.items.map((i: any) => ({
            itemName: i.itemName,
            quantity: i.quantity,
            price: i.price,
            subtotal: i.subtotal,
          })),
          subtotal: order.subtotal,
          discountAmount: order.discountAmount,
          taxAmount: order.taxAmount,
          grandTotal: order.grandTotal,
          orderStatus: order.orderStatus,
          notes: order.notes,
          createdAt: order.createdAt,
        });
        setPaymentOrderId(order._id);
        setPaymentGrandTotal(order.grandTotal);
        // Dialog will be opened via Process Payment button

        toast.success(`Order ${order.orderNumber} created successfully!`);
      } else {
        toast.error('Unexpected response from server. Please try again.');
      }
    } catch (err: any) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Failed to create order. Please try again.';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  // ── Handle Hold Order (future-ready stub) ──────────────────────────────────
  const handleHoldOrder = () => {
    toast('Hold Order feature is coming soon!', { icon: '⏸️' });
  };

  // ── New Order (reset after success modal) ──────────────────────────────────
  const handleNewOrder = () => {
    setSubmittedOrder(null);
    handleClearCart();
  };

  // ── Total items count ──────────────────────────────────────────────────────
  const totalCartItems = cartItems.reduce((acc, c) => acc + c.quantity, 0);

  return (
    <div className="flex flex-col gap-4 h-full">
      {/* ── POS Header ─────────────────────────────────────────────────────── */}
      <POSHeader
        totalItems={totalCartItems}
        grandTotal={totals.grandTotal}
      />

      {/* ── Main Two-Panel Layout ──────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1 min-h-0">
        {/* ── LEFT PANEL: Category + Search + Menu Grid ──────────────────── */}
        <div className="lg:col-span-8 flex flex-col gap-3 min-h-0">
          {/* Search Bar */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search menu items by name, SKU, or category…"
              className="w-full pl-10 pr-10 py-2.5 text-sm bg-white border border-slate-200 rounded-2xl shadow-xs focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
            />
            {searchQuery ? (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={loadMenuItems}
                disabled={loadingMenu}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600 transition-colors"
                title="Refresh Menu"
              >
                <RefreshCw className={`w-4 h-4 ${loadingMenu ? 'animate-spin text-blue-500' : ''}`} />
              </button>
            )}
          </div>

          {/* Category Chips */}
          <CategoryBar
            categories={categories}
            selectedCategoryId={selectedCategoryId}
            onSelectCategory={(id) => {
              setSelectedCategoryId(id);
              setSearchQuery('');
            }}
            totalMenuCount={menuItems.length}
          />

          {/* Menu Item Grid — scrollable area */}
          <div className="flex-1 overflow-y-auto min-h-0 scrollbar-thin scrollbar-thumb-slate-200 pr-1">
            <MenuGrid
              items={menuItems}
              loading={loadingMenu}
              cartQuantities={cartQuantities}
              onAddToCart={handleAddToCart}
            />
          </div>
        </div>

        {/* ── RIGHT PANEL: Customer + Cart + Summary ─────────────────────── */}
        <div className="lg:col-span-4 flex flex-col gap-3 min-h-0 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200">
          {/* Customer Selector */}
          <CustomerSelector
            selectedCustomer={selectedCustomer}
            onSelectCustomer={setSelectedCustomer}
          />

          {/* Cart List */}
          <div className="flex-1 min-h-[280px]">
            <CartList
              cartItems={cartItems}
              onUpdateQuantity={handleUpdateQuantity}
              onRemoveItem={handleRemoveItem}
              onClearCart={handleClearCart}
            />
          </div>

          {/* Order Summary with Discount, Notes & Action Buttons */}
          <OrderSummary
            subtotal={totals.subtotal}
            taxAmount={totals.taxAmount}
            discountAmount={totals.discountAmount}
            grandTotal={totals.grandTotal}
            discount={discount}
            notes={notes}
            submitting={submitting}
            canCreateOrder={canCreateOrder}
            itemCount={totalCartItems}
            onUpdateDiscount={setDiscount}
            onUpdateNotes={setNotes}
            onHoldOrder={handleHoldOrder}
            onSubmitOrder={handleSubmitOrder}
          />
        </div>
      </div>

      {/* ── Order Success Modal ──────────────────────────────────────────── */}
      {submittedOrder && (
        <OrderSuccessModal
          order={submittedOrder}
          onNewOrder={handleNewOrder}
          onClose={() => setSubmittedOrder(null)}
          onProcessPayment={() => setShowPaymentDialog(true)}
        />
      )}
      {/* Payment Dialog */}
      {showPaymentDialog && paymentOrderId && (
        <PaymentDialog
          orderId={paymentOrderId}
          grandTotal={paymentGrandTotal}
          onClose={() => setShowPaymentDialog(false)}
          onSuccess={(payment) => {
            const paymentData = (payment as any)?.data || payment;
            toast.success('Payment processed successfully!');
            setSubmittedOrder((prev) =>
              prev ? { ...prev, orderStatus: 'completed' } : prev
            );
            setShowPaymentDialog(false);
            setPaymentSuccess({
              orderId: paymentOrderId,
              orderNumber: submittedOrder?.orderNumber || '',
              invoiceNumber: submittedOrder?.invoiceNumber || '',
              grandTotal: paymentGrandTotal,
              paymentMethod: paymentData?.paymentMethod,
            });
          }}
        />
      )}
      {paymentSuccess && (
        <PaymentSuccessModal
          orderId={paymentSuccess.orderId}
          invoiceNumber={paymentSuccess.invoiceNumber}
          orderNumber={paymentSuccess.orderNumber}
          grandTotal={paymentSuccess.grandTotal}
          paymentMethod={paymentSuccess.paymentMethod}
          canPrint={canPrintReceipt}
          canReprint={canReprintReceipt}
          onClose={() => {
            setPaymentSuccess(null);
            setSubmittedOrder(null);
          }}
          onNewOrder={() => {
            setPaymentSuccess(null);
            handleNewOrder();
          }}
        />
      )}
    </div>
  );
};
