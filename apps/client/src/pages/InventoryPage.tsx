import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Boxes, AlertTriangle, Truck, ShoppingCart, Activity, Package } from 'lucide-react';
import { InventoryDashboardPage } from '../features/inventory/pages/InventoryDashboardPage';
import { InventoryItemsPage } from '../features/inventory/pages/InventoryItemsPage';
import { LowStockPage } from '../features/inventory/pages/LowStockPage';
import { SuppliersPage } from '../features/inventory/pages/SuppliersPage';
import { PurchasesPage } from '../features/inventory/pages/PurchasesPage';
import { StockMovementsPage } from '../features/inventory/pages/StockMovementsPage';
import { RecipesPage } from '../features/inventory/pages/RecipesPage';
import type { InventoryTab } from '../features/inventory/types';


export const InventoryPage: React.FC = () => {
  const { tab } = useParams();
  const navigate = useNavigate();
  const activeTab = (tab as InventoryTab) || 'dashboard';

  const handleTabChange = (newTab: InventoryTab) => {
    if (newTab === 'dashboard') {
      navigate('/inventory');
    } else {
      navigate(`/inventory/${newTab}`);
    }
  };

  const tabs = [
    { id: 'dashboard', label: 'Overview', icon: <Boxes className="w-4 h-4" /> },
    { id: 'items', label: 'Items', icon: <Package className="w-4 h-4" /> },
    { id: 'low-stock', label: 'Low Stock', icon: <AlertTriangle className="w-4 h-4" /> },
    { id: 'suppliers', label: 'Suppliers', icon: <Truck className="w-4 h-4" /> },
    { id: 'purchases', label: 'Purchases', icon: <ShoppingCart className="w-4 h-4" /> },
    { id: 'movements', label: 'Stock Movements', icon: <Activity className="w-4 h-4" /> },
    { id: 'recipes', label: 'Recipes / BOM', icon: <Boxes className="w-4 h-4" /> },
  ] as const;

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <InventoryDashboardPage />;
      case 'items': return <InventoryItemsPage />;
      case 'low-stock': return <LowStockPage />;
      case 'suppliers': return <SuppliersPage />;
      case 'purchases': return <PurchasesPage />;
      case 'movements': return <StockMovementsPage />;
      case 'recipes': return <RecipesPage />;
      default: return <InventoryDashboardPage />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border shadow-xs">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Inventory & Stock</h1>
        <p className="text-sm text-slate-500 mt-1">Manage ingredients, suppliers, purchases, and recipes.</p>
        
        <div className="mt-6 flex overflow-x-auto gap-2 border-b border-slate-100 pb-0 scrollbar-none whitespace-nowrap">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id as InventoryTab)}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.id 
                  ? 'border-blue-600 text-blue-600' 
                  : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
              }`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="animate-in fade-in duration-300">
        {renderContent()}
      </div>
    </div>
  );
};
