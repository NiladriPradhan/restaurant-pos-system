import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { orderSettingsSchema } from '@restaurant-pos/validation';
import type { OrderSettings } from '@restaurant-pos/types';
import { Save } from 'lucide-react';

interface OrderSettingsFormProps {
  initialValues: OrderSettings;
  onSave: (data: OrderSettings) => void;
  isSaving: boolean;
}

export const OrderSettingsForm: React.FC<OrderSettingsFormProps> = ({
  initialValues,
  onSave,
  isSaving,
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<OrderSettings>({
    resolver: zodResolver(orderSettingsSchema),
    defaultValues: initialValues,
  });

  return (
    <form onSubmit={handleSubmit(onSave)} className="space-y-6">
      <div className="border-b border-slate-100 pb-4">
        <h3 className="text-base font-bold text-slate-800">Order & Invoice Settings</h3>
        <p className="text-xs text-slate-500">Configure numbering prefixes, cancellation policies, and ordering rules.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Order Number Prefix</label>
          <input
            type="text"
            {...register('orderPrefix')}
            placeholder="ORD"
            className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none uppercase font-mono font-semibold"
          />
          {errors.orderPrefix && <p className="text-xs text-rose-500 mt-1">{errors.orderPrefix.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Invoice Number Prefix</label>
          <input
            type="text"
            {...register('invoicePrefix')}
            placeholder="INV"
            className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none uppercase font-mono font-semibold"
          />
          {errors.invoicePrefix && <p className="text-xs text-rose-500 mt-1">{errors.invoicePrefix.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Starting Counter Number</label>
          <input
            type="number"
            {...register('startingNumber', { valueAsNumber: true })}
            placeholder="1001"
            className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none font-mono font-semibold text-slate-800"
          />
          {errors.startingNumber && <p className="text-xs text-rose-500 mt-1">{errors.startingNumber.message}</p>}
        </div>
      </div>

      <div className="space-y-3 pt-2">
        <label className="block text-xs font-semibold text-slate-700">POS Order Rules & Permissions</label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
          <label className="flex items-center gap-3 cursor-pointer text-xs font-medium text-slate-700">
            <input type="checkbox" {...register('allowCancellation')} className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500" />
            Allow Order Cancellation (Authorized staff)
          </label>
          <label className="flex items-center gap-3 cursor-pointer text-xs font-medium text-slate-700">
            <input type="checkbox" {...register('allowEditing')} className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500" />
            Allow Order Editing (Draft / In-progress)
          </label>
          <label className="flex items-center gap-3 cursor-pointer text-xs font-medium text-slate-700">
            <input type="checkbox" {...register('requireCustomer')} className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500" />
            Require Customer Selection for Orders
          </label>
          <label className="flex items-center gap-3 cursor-pointer text-xs font-medium text-slate-700">
            <input type="checkbox" {...register('allowNegativeInventory')} className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500" />
            Allow Ordering Items with Zero / Negative Stock
          </label>
        </div>
      </div>

      <div className="flex justify-end pt-4 border-t border-slate-100">
        <button
          type="submit"
          disabled={isSaving}
          className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold text-sm flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {isSaving ? 'Saving Changes...' : 'Save Order Settings'}
        </button>
      </div>
    </form>
  );
};
