/* eslint-disable @typescript-eslint/no-explicit-any */


import React, { useState } from 'react';
import {
  Building2,
  Receipt,
  Percent,
  Globe,
  ShoppingBag,
  CreditCard,
  Package,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import {
  useSettings,
  useUpdateSettings,
  useUploadLogo,
  useDeleteLogo,
} from '../hooks/useSettings';
import { RestaurantSettingsForm } from '../components/settings/RestaurantSettingsForm';
import { ReceiptSettingsForm } from '../components/settings/ReceiptSettingsForm';
import { TaxSettingsForm } from '../components/settings/TaxSettingsForm';
import { RegionalSettingsForm } from '../components/settings/RegionalSettingsForm';
import { OrderSettingsForm } from '../components/settings/OrderSettingsForm';
import { PaymentSettingsForm } from '../components/settings/PaymentSettingsForm';
import { InventorySettingsForm } from '../components/settings/InventorySettingsForm';
import type { RestaurantSettings } from '@restaurant-pos/types';
import { useAuth } from '../contexts/AuthContext';

type SettingsTab = 'restaurant' | 'receipt' | 'tax' | 'regional' | 'orders' | 'payments' | 'inventory';

const TABS: { id: SettingsTab; label: string; icon: React.ElementType }[] = [
  { id: 'restaurant', label: 'Restaurant', icon: Building2 },
  { id: 'receipt', label: 'Receipt', icon: Receipt },
  { id: 'tax', label: 'Tax', icon: Percent },
  { id: 'regional', label: 'Currency & Regional', icon: Globe },
  { id: 'orders', label: 'Orders', icon: ShoppingBag },
  { id: 'payments', label: 'Payments', icon: CreditCard },
  { id: 'inventory', label: 'Inventory', icon: Package },
];

export const SettingsPage: React.FC = () => {
  const { user } = useAuth();
  const role = user?.role?.toLowerCase() || '';
  const isReadOnly = role === 'cashier';

  const [activeTab, setActiveTab] = useState<SettingsTab>('restaurant');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const { data, isLoading, isError, refetch } = useSettings();
  const updateMutation = useUpdateSettings();
  const uploadLogoMutation = useUploadLogo();
  const deleteLogoMutation = useDeleteLogo();

  const settings: RestaurantSettings = data?.data || {
    restaurant: {
      name: 'Food Corner Restaurant',
      logo: '',
      address: '12 Park Street',
      city: 'Kolkata',
      state: 'West Bengal',
      country: 'India',
      pinCode: '700016',
      phone: '+91 98765 43210',
      email: 'contact@foodcorner.example',
      website: 'www.foodcorner.example',
      gstNumber: '19ABCDE1234F1Z5',
    },
    receipt: {
      paperSize: '80mm',
      showLogo: true,
      showRestaurantName: true,
      showAddress: true,
      showPhone: true,
      showGstNumber: true,
      headerMessage: 'Welcome to Food Corner Restaurant',
      footerMessage: 'Thank you for visiting Food Corner Restaurant! Visit Again!',
    },
    tax: {
      enabled: true,
      name: 'GST',
      rate: 5,
      type: 'exclusive',
    },
    regional: {
      currency: 'INR',
      currencySymbol: '₹',
      timezone: 'Asia/Kolkata',
      dateFormat: 'DD/MM/YYYY',
      timeFormat: '12 Hour',
    },
    order: {
      orderPrefix: 'ORD',
      invoicePrefix: 'INV',
      startingNumber: 1001,
      allowCancellation: true,
      allowEditing: true,
      requireCustomer: false,
      allowNegativeInventory: false,
    },
    payment: {
      enabledMethods: ['cash', 'upi', 'card', 'debit'],
    },
    inventory: {
      lowStockAlerts: true,
      defaultMinStock: 10,
      allowNegativeStock: false,
      autoStockDeduction: true,
    },
  };

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Map tab IDs to the backend schema keys (tab "orders" → key "order", etc.)
  const TAB_TO_SCHEMA_KEY: Record<SettingsTab, string> = {
    restaurant: 'restaurant',
    receipt: 'receipt',
    tax: 'tax',
    regional: 'regional',
    orders: 'order',
    payments: 'payment',
    inventory: 'inventory',
  };

  const handleSaveSection = (sectionData: any, sectionName: string) => {
    if (isReadOnly) {
      showToast('Cashiers are in read-only mode for settings.', 'error');
      return;
    }

    const schemaKey = TAB_TO_SCHEMA_KEY[activeTab];
    updateMutation.mutate(
      { [schemaKey]: sectionData },
      {
        onSuccess: () => {
          showToast(`${sectionName} saved successfully!`, 'success');
        },
        onError: (err: any) => {
          const errMsg = err?.response?.data?.message || 'Failed to save changes.';
          showToast(errMsg, 'error');
        },
      }
    );
  };

  const handleLogoUpload = (base64: string) => {
    if (isReadOnly) return;
    uploadLogoMutation.mutate(base64, {
      onSuccess: () => showToast('Restaurant logo updated successfully!', 'success'),
      onError: () => showToast('Failed to upload logo.', 'error'),
    });
  };

  const handleLogoRemove = () => {
    if (isReadOnly) return;
    deleteLogoMutation.mutate(undefined, {
      onSuccess: () => showToast('Restaurant logo removed.', 'success'),
      onError: () => showToast('Failed to remove logo.', 'error'),
    });
  };

  if (isLoading) {
    return (
      <div className="p-12 text-center text-slate-500 font-medium">
        Loading restaurant configuration...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-8 bg-rose-50 border border-rose-200 rounded-2xl text-center text-rose-700">
        <p className="font-bold">Failed to load settings.</p>
        <button
          onClick={() => refetch()}
          className="mt-3 px-4 py-2 bg-rose-600 text-white rounded-xl text-xs font-semibold cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Toast Notification Banner */}
      {toast && (
        <div
          className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-2xl shadow-xl border flex items-center gap-2 text-sm font-semibold transition-all ${toast.type === 'success'
              ? 'bg-emerald-600 text-white border-emerald-700'
              : 'bg-rose-600 text-white border-rose-700'
            }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5" />
          ) : (
            <AlertCircle className="w-5 h-5" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Settings & Configuration</h1>
          <p className="text-xs text-slate-500">Manage global restaurant preferences, tax rates, receipt formatting, and operational rules.</p>
        </div>
        {isReadOnly && (
          <span className="px-3 py-1 bg-amber-100 text-amber-800 rounded-full text-xs font-bold">
            Read-Only (Cashier Mode)
          </span>
        )}
      </div>

      {/* Main Settings Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden flex flex-col md:flex-row min-h-[550px]">
        {/* Sidebar Tabs */}
        <div className="w-full md:w-64 bg-slate-50/70 border-b md:border-b-0 md:border-r border-slate-200 p-3 flex md:flex-col gap-1 overflow-x-auto shrink-0">
          {TABS.map((tab) => {
            const IconComponent = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${isActive
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-200/60 hover:text-slate-900'
                  }`}
              >
                <IconComponent className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content Panel */}
        <div className={`flex-1 p-6 md:p-8 ${isReadOnly ? 'pointer-events-none opacity-80' : ''}`}>
          {activeTab === 'restaurant' && (
            <RestaurantSettingsForm
              initialValues={settings.restaurant}
              onSave={(data) => handleSaveSection(data, 'Restaurant Information')}
              onLogoUpload={handleLogoUpload}
              onLogoRemove={handleLogoRemove}
              isSaving={updateMutation.isPending}
            />
          )}

          {activeTab === 'receipt' && (
            <ReceiptSettingsForm
              initialValues={settings.receipt}
              onSave={(data) => handleSaveSection(data, 'Receipt Settings')}
              isSaving={updateMutation.isPending}
            />
          )}

          {activeTab === 'tax' && (
            <TaxSettingsForm
              initialValues={settings.tax}
              onSave={(data) => handleSaveSection(data, 'Tax Settings')}
              isSaving={updateMutation.isPending}
            />
          )}

          {activeTab === 'regional' && (
            <RegionalSettingsForm
              initialValues={settings.regional}
              onSave={(data) => handleSaveSection(data, 'Regional Settings')}
              isSaving={updateMutation.isPending}
            />
          )}

          {activeTab === 'orders' && (
            <OrderSettingsForm
              initialValues={settings.order}
              onSave={(data) => handleSaveSection(data, 'Order Settings')}
              isSaving={updateMutation.isPending}
            />
          )}

          {activeTab === 'payments' && (
            <PaymentSettingsForm
              initialValues={settings.payment}
              onSave={(data) => handleSaveSection(data, 'Payment Settings')}
              isSaving={updateMutation.isPending}
            />
          )}

          {activeTab === 'inventory' && (
            <InventorySettingsForm
              initialValues={settings.inventory}
              onSave={(data) => handleSaveSection(data, 'Inventory Settings')}
              isSaving={updateMutation.isPending}
            />
          )}
        </div>
      </div>
    </div>
  );
};
