import React from 'react';
import { Plus, Check, Utensils, AlertCircle } from 'lucide-react';
import type { MenuItemData as MenuItem } from '../../api/menu.api';

interface CartMap {
  [menuItemId: string]: number;
}

interface MenuGridProps {
  items: MenuItem[];
  loading: boolean;
  cartQuantities: CartMap;
  onAddToCart: (item: MenuItem) => void;
}

export const MenuGrid: React.FC<MenuGridProps> = ({
  items,
  loading,
  cartQuantities,
  onAddToCart,
}) => {
  if (loading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="h-44 bg-slate-100 rounded-2xl animate-pulse border border-slate-200"
          ></div>
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="py-16 text-center bg-white rounded-2xl border border-slate-200 p-6">
        <div className="w-12 h-12 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-3">
          <Utensils className="w-6 h-6" />
        </div>
        <h3 className="text-base font-semibold text-slate-800 mb-1">No Menu Items Found</h3>
        <p className="text-xs text-slate-500 max-w-xs mx-auto">
          Try selecting a different category or adjusting your search term.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
      {items.map((item) => {
        const id = item._id || item.id || '';
        const isAvailable = item.available !== false;
        const qtyInCart = cartQuantities[id] || 0;

        return (
          <button
            key={id}
            disabled={!isAvailable}
            onClick={() => onAddToCart(item)}
            className={`group relative text-left bg-white rounded-2xl border transition-all duration-150 flex flex-col justify-between overflow-hidden ${
              !isAvailable
                ? 'opacity-60 bg-slate-50 border-slate-200 cursor-not-allowed'
                : qtyInCart > 0
                ? 'border-blue-500 ring-2 ring-blue-500/20 shadow-sm'
                : 'border-slate-200 hover:border-blue-300 hover:shadow-md'
            }`}
          >
            {/* Quantity Pill Badge in Cart */}
            {qtyInCart > 0 && (
              <div className="absolute top-2.5 right-2.5 z-10 bg-blue-600 text-white font-bold text-[11px] px-2 py-0.5 rounded-full shadow-xs flex items-center gap-1">
                <Check className="w-3 h-3" />
                <span>{qtyInCart} in Cart</span>
              </div>
            )}

            {/* Image Container / Placeholder */}
            <div className="h-28 w-full bg-slate-100 relative overflow-hidden flex items-center justify-center">
              {item.image ? (
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center text-slate-400">
                  <Utensils className="w-8 h-8 opacity-40" />
                </div>
              )}

              {/* Status overlay if unavailable */}
              {!isAvailable && (
                <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-2 text-center">
                  <span className="bg-red-600 text-white text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wider shadow-xs flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    Unavailable
                  </span>
                </div>
              )}
            </div>

            {/* Content Details */}
            <div className="p-3 space-y-1.5 flex-1 flex flex-col justify-between">
              <div>
                <p className="text-xs font-bold text-slate-900 line-clamp-1 group-hover:text-blue-600 transition-colors">
                  {item.name}
                </p>
                {item.sku && (
                  <p className="text-[10px] font-mono text-slate-400">SKU: {item.sku}</p>
                )}
              </div>

              <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                <div>
                  <span className="text-sm font-extrabold text-slate-900">
                    ₹{item.price.toLocaleString('en-IN')}
                  </span>
                  {item.taxPercentage ? (
                    <span className="text-[9px] text-slate-400 block font-medium">
                      +{item.taxPercentage}% GST
                    </span>
                  ) : null}
                </div>

                <div
                  className={`w-7 h-7 rounded-xl flex items-center justify-center transition-colors ${
                    !isAvailable
                      ? 'bg-slate-200 text-slate-400'
                      : qtyInCart > 0
                      ? 'bg-blue-600 text-white'
                      : 'bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white'
                  }`}
                >
                  <Plus className="w-4 h-4" />
                </div>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
};
