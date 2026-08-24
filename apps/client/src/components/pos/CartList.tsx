import React, { useState } from 'react';
import { ShoppingBag, Plus, Minus, Trash2, AlertTriangle, X } from 'lucide-react';
import type { MenuItemData as MenuItem } from '../../api/menu.api';

export interface CartItemState {
  menuItem: MenuItem;
  quantity: number;
}

interface CartListProps {
  cartItems: CartItemState[];
  onUpdateQuantity: (menuItemId: string, newQty: number) => void;
  onRemoveItem: (menuItemId: string) => void;
  onClearCart: () => void;
}

export const CartList: React.FC<CartListProps> = ({
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}) => {
  const [showClearConfirm, setShowClearConfirm] = useState<boolean>(false);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="p-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-blue-50 text-blue-600 rounded-lg">
            <ShoppingBag className="w-4 h-4" />
          </div>
          <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
            Cart Items ({cartItems.reduce((acc, item) => acc + item.quantity, 0)})
          </span>
        </div>

        {cartItems.length > 0 && (
          <button
            onClick={() => setShowClearConfirm(true)}
            className="text-xs font-semibold text-red-600 hover:text-red-700 hover:bg-red-50 px-2.5 py-1 rounded-lg transition-colors flex items-center gap-1"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        )}
      </div>

      {/* Cart Item Rows */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2 max-h-[340px] scrollbar-thin scrollbar-thumb-slate-200">
        {cartItems.length === 0 ? (
          <div className="py-12 text-center text-slate-400 space-y-2">
            <ShoppingBag className="w-10 h-10 mx-auto opacity-30 text-slate-400" />
            <p className="text-xs font-medium text-slate-500">Cart is empty</p>
            <p className="text-[11px] text-slate-400 max-w-[200px] mx-auto">
              Select items from the menu grid to begin building the order.
            </p>
          </div>
        ) : (
          cartItems.map(({ menuItem, quantity }) => {
            const id = menuItem._id || menuItem.id || '';
            const lineSubtotal = menuItem.price * quantity;

            return (
              <div
                key={id}
                className="p-3 bg-slate-50/80 rounded-xl border border-slate-200/80 flex items-center justify-between gap-3 text-xs"
              >
                {/* Item Name & Unit Price */}
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-slate-900 truncate">{menuItem.name}</p>
                  <p className="text-[11px] text-slate-500">
                    ₹{menuItem.price.toLocaleString('en-IN')}{' '}
                    {menuItem.taxPercentage ? `(+${menuItem.taxPercentage}% GST)` : ''}
                  </p>
                </div>

                {/* Quantity Controls */}
                <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg p-1 shadow-2xs">
                  <button
                    onClick={() => onUpdateQuantity(id, quantity - 1)}
                    aria-label="Decrease quantity"
                    className="w-7 h-7 sm:w-8 sm:h-8 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-xs transition-colors"
                    title="Decrease Quantity"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>

                  <input
                    type="number"
                    min="1"
                    max="99"
                    value={quantity}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      if (!isNaN(val) && val > 0) {
                        onUpdateQuantity(id, val);
                      }
                    }}
                    className="w-8 text-center font-bold text-slate-900 text-xs focus:outline-none bg-transparent"
                  />

                  <button
                    onClick={() => onUpdateQuantity(id, quantity + 1)}
                    aria-label="Increase quantity"
                    className="w-7 h-7 sm:w-8 sm:h-8 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-xs transition-colors"
                    title="Increase Quantity"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Line Total & Remove */}
                <div className="flex items-center gap-2 text-right min-w-[70px] justify-end">
                  <span className="font-extrabold text-slate-900">
                    ₹{lineSubtotal.toLocaleString('en-IN')}
                  </span>
                  <button
                    onClick={() => onRemoveItem(id)}
                    aria-label="Remove item"
                    className="text-slate-400 hover:text-red-600 p-1.5 min-h-[32px] min-w-[32px] flex items-center justify-center rounded-md transition-colors"
                    title="Remove Item"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Clear Cart Confirmation Dialog */}
      {showClearConfirm && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-xs w-full p-5 text-center space-y-3">
            <div className="w-10 h-10 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-slate-900">Clear Shopping Cart?</h4>
            <p className="text-xs text-slate-500">
              Are you sure you want to remove all items from the cart?
            </p>
            <div className="flex items-center justify-center gap-2 pt-2">
              <button
                onClick={() => setShowClearConfirm(false)}
                className="px-3 py-1.5 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  onClearCart();
                  setShowClearConfirm(false);
                }}
                className="px-4 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl"
              >
                Clear Cart
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
