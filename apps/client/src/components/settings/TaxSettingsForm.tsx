import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { taxSettingsSchema } from '@restaurant-pos/validation';
import type { TaxSettings } from '@restaurant-pos/types';
import { Save, Percent } from 'lucide-react';

interface TaxSettingsFormProps {
  initialValues: TaxSettings;
  onSave: (data: TaxSettings) => void;
  isSaving: boolean;
}

export const TaxSettingsForm: React.FC<TaxSettingsFormProps> = ({
  initialValues,
  onSave,
  isSaving,
}) => {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<TaxSettings>({
    resolver: zodResolver(taxSettingsSchema),
    defaultValues: initialValues,
  });

  const taxEnabled = watch('enabled');
  const taxType = watch('type');

  return (
    <form onSubmit={handleSubmit(onSave)} className="space-y-6">
      <div className="border-b border-slate-100 pb-4">
        <h3 className="text-base font-bold text-slate-800">Tax Settings</h3>
        <p className="text-xs text-slate-500">Configure global tax rate and calculation behavior across POS, receipts, and reporting modules.</p>
      </div>

      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex items-center justify-between">
        <div>
          <label className="text-sm font-bold text-slate-800 block">Enable Tax Calculation</label>
          <p className="text-xs text-slate-500">When enabled, orders will automatically apply configured tax rates.</p>
        </div>
        <input
          type="checkbox"
          {...register('enabled')}
          className="w-5 h-5 text-emerald-600 rounded focus:ring-emerald-500 cursor-pointer"
        />
      </div>

      <div className={`grid grid-cols-1 sm:grid-cols-2 gap-4 ${!taxEnabled ? 'opacity-50 pointer-events-none' : ''}`}>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Tax Label / Name</label>
          <input
            type="text"
            {...register('name')}
            placeholder="GST"
            className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
          />
          {errors.name && <p className="text-xs text-rose-500 mt-1">{errors.name.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Default Tax Rate (%)</label>
          <div className="relative">
            <input
              type="number"
              step="0.01"
              {...register('rate', { valueAsNumber: true })}
              placeholder="5"
              className="w-full pl-3.5 pr-8 py-2 text-sm bg-slate-50 border rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none font-semibold text-slate-800"
            />
            <Percent className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
          </div>
          {errors.rate && <p className="text-xs text-rose-500 mt-1">{errors.rate.message}</p>}
        </div>

        <div className="sm:col-span-2 space-y-2">
          <label className="block text-xs font-semibold text-slate-700">Tax Type</label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setValue('type', 'exclusive', { shouldDirty: true })}
              className={`p-3 rounded-xl border-2 text-left transition-all cursor-pointer ${
                taxType === 'exclusive'
                  ? 'border-emerald-500 bg-emerald-50/50 text-emerald-800 font-bold'
                  : 'border-slate-200 text-slate-600 bg-white'
              }`}
            >
              <div className="text-xs">Exclusive Tax</div>
              <div className="text-[11px] font-normal text-slate-500">Tax is added on top of item subtotal.</div>
            </button>

            <button
              type="button"
              onClick={() => setValue('type', 'inclusive', { shouldDirty: true })}
              className={`p-3 rounded-xl border-2 text-left transition-all cursor-pointer ${
                taxType === 'inclusive'
                  ? 'border-emerald-500 bg-emerald-50/50 text-emerald-800 font-bold'
                  : 'border-slate-200 text-slate-600 bg-white'
              }`}
            >
              <div className="text-xs">Inclusive Tax</div>
              <div className="text-[11px] font-normal text-slate-500">Tax is already included in item pricing.</div>
            </button>
          </div>
        </div>
      </div>

      <div className="flex justify-end pt-4 border-t border-slate-100">
        <button
          type="submit"
          disabled={isSaving}
          className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold text-sm flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {isSaving ? 'Saving Changes...' : 'Save Tax Settings'}
        </button>
      </div>
    </form>
  );
};
