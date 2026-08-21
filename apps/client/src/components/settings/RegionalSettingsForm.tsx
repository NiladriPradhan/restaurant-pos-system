import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { regionalSettingsSchema } from '@restaurant-pos/validation';
import type { RegionalSettings } from '@restaurant-pos/types';
import { Save } from 'lucide-react';

interface RegionalSettingsFormProps {
  initialValues: RegionalSettings;
  onSave: (data: RegionalSettings) => void;
  isSaving: boolean;
}

const COMMON_CURRENCIES = [
  { code: 'INR', symbol: '₹', name: 'Indian Rupee (INR)' },
  { code: 'USD', symbol: '$', name: 'US Dollar (USD)' },
  { code: 'EUR', symbol: '€', name: 'Euro (EUR)' },
  { code: 'GBP', symbol: '£', name: 'British Pound (GBP)' },
  { code: 'AED', symbol: 'AED', name: 'UAE Dirham (AED)' },
];

const COMMON_TIMEZONES = [
  'Asia/Kolkata',
  'UTC',
  'America/New_York',
  'America/Los_Angeles',
  'Europe/London',
  'Asia/Dubai',
  'Asia/Singapore',
];

export const RegionalSettingsForm: React.FC<RegionalSettingsFormProps> = ({
  initialValues,
  onSave,
  isSaving,
}) => {
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<RegionalSettings>({
    resolver: zodResolver(regionalSettingsSchema),
    defaultValues: initialValues,
  });

  const handleCurrencySelect = (code: string) => {
    const found = COMMON_CURRENCIES.find((c) => c.code === code);
    setValue('currency', code, { shouldDirty: true });
    if (found) {
      setValue('currencySymbol', found.symbol, { shouldDirty: true });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSave)} className="space-y-6">
      <div className="border-b border-slate-100 pb-4">
        <h3 className="text-base font-bold text-slate-800">Currency & Regional Settings</h3>
        <p className="text-xs text-slate-500">Configure currency formatting, primary timezone, date and time display options.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Currency Code</label>
          <select
            {...register('currency')}
            onChange={(e) => handleCurrencySelect(e.target.value)}
            className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none cursor-pointer"
          >
            {COMMON_CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.name}
              </option>
            ))}
          </select>
          {errors.currency && <p className="text-xs text-rose-500 mt-1">{errors.currency.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Currency Symbol</label>
          <input
            type="text"
            {...register('currencySymbol')}
            placeholder="₹"
            className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none font-bold text-slate-800"
          />
          {errors.currencySymbol && <p className="text-xs text-rose-500 mt-1">{errors.currencySymbol.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Timezone</label>
          <select
            {...register('timezone')}
            className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none cursor-pointer"
          >
            {COMMON_TIMEZONES.map((tz) => (
              <option key={tz} value={tz}>
                {tz}
              </option>
            ))}
          </select>
          {errors.timezone && <p className="text-xs text-rose-500 mt-1">{errors.timezone.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Date Format</label>
          <select
            {...register('dateFormat')}
            className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none cursor-pointer"
          >
            <option value="DD/MM/YYYY">DD/MM/YYYY (e.g. 14/08/2026)</option>
            <option value="MM/DD/YYYY">MM/DD/YYYY (e.g. 08/14/2026)</option>
            <option value="YYYY-MM-DD">YYYY-MM-DD (e.g. 2026-08-14)</option>
          </select>
          {errors.dateFormat && <p className="text-xs text-rose-500 mt-1">{errors.dateFormat.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Time Format</label>
          <select
            {...register('timeFormat')}
            className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none cursor-pointer"
          >
            <option value="12 Hour">12 Hour (e.g. 09:30 PM)</option>
            <option value="24 Hour">24 Hour (e.g. 21:30)</option>
          </select>
          {errors.timeFormat && <p className="text-xs text-rose-500 mt-1">{errors.timeFormat.message}</p>}
        </div>
      </div>

      <div className="flex justify-end pt-4 border-t border-slate-100">
        <button
          type="submit"
          disabled={isSaving}
          className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold text-sm flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {isSaving ? 'Saving Changes...' : 'Save Regional Settings'}
        </button>
      </div>
    </form>
  );
};
