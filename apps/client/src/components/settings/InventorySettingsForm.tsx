import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { inventorySettingsSchema } from '@restaurant-pos/validation';
import type { InventorySettings } from '@restaurant-pos/types';
import { Save, AlertTriangle } from 'lucide-react';

interface InventorySettingsFormProps {
  initialValues: InventorySettings;
  onSave: (data: InventorySettings) => void;
  isSaving: boolean;
}

export const InventorySettingsForm: React.FC<InventorySettingsFormProps> = ({
  initialValues,
  onSave,
  isSaving,
}) => {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<InventorySettings>({
    resolver: zodResolver(inventorySettingsSchema),
    defaultValues: initialValues,
  });

  const autoStockDeduction = watch('autoStockDeduction');

  return (
    <form onSubmit={handleSubmit(onSave)} className="space-y-6">
      <div className="border-b border-slate-100 pb-4">
        <h3 className="text-base font-bold text-slate-800">Inventory & Stock Settings</h3>
        <p className="text-xs text-slate-500">Configure low stock threshold defaults, stock deduction behavior, and inventory rules.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Default Minimum Stock Threshold</label>
          <input
            type="number"
            {...register('defaultMinStock', { valueAsNumber: true })}
            placeholder="10"
            className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none font-semibold text-slate-800"
          />
          {errors.defaultMinStock && <p className="text-xs text-rose-500 mt-1">{errors.defaultMinStock.message}</p>}
        </div>
      </div>

      <div className="space-y-3 pt-2">
        <label className="block text-xs font-semibold text-slate-700">Automation & Alert Controls</label>
        <div className="grid grid-cols-1 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
          <label className="flex items-center justify-between cursor-pointer">
            <div>
              <span className="text-xs font-bold text-slate-800 block">Low Stock Alert Notifications</span>
              <span className="text-[11px] text-slate-500 block">Flag items in dashboard when stock drops below threshold.</span>
            </div>
            <input type="checkbox" {...register('lowStockAlerts')} className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500" />
          </label>

          <hr className="border-slate-200" />

          <label className="flex items-center justify-between cursor-pointer">
            <div>
              <span className="text-xs font-bold text-slate-800 block">Allow Negative Stock Levels</span>
              <span className="text-[11px] text-slate-500 block">Allow stock quantities to drop below 0 when items are ordered.</span>
            </div>
            <input type="checkbox" {...register('allowNegativeStock')} className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500" />
          </label>

          <hr className="border-slate-200" />

          <label className="flex items-center justify-between cursor-pointer">
            <div>
              <span className="text-xs font-bold text-slate-800 block">Automatic Stock Deduction on Payment</span>
              <span className="text-[11px] text-slate-500 block">Automatically deduct ingredient stock when POS payments complete.</span>
            </div>
            <input type="checkbox" {...register('autoStockDeduction')} className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500" />
          </label>
        </div>
      </div>

      {!autoStockDeduction && (
        <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold block">Important Notice:</span>
            Disabling automatic stock deduction means POS order payments will not automatically deduct inventory ingredient levels. Authorized managers will need to adjust stock manually.
          </div>
        </div>
      )}

      <div className="flex justify-end pt-4 border-t border-slate-100">
        <button
          type="submit"
          disabled={isSaving}
          className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold text-sm flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {isSaving ? 'Saving Changes...' : 'Save Inventory Settings'}
        </button>
      </div>
    </form>
  );
};
