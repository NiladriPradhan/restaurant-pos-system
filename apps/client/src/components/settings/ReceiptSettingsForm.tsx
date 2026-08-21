import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { receiptSettingsSchema } from '@restaurant-pos/validation';
import type { ReceiptSettings } from '@restaurant-pos/types';
import { Save, Printer } from 'lucide-react';

interface ReceiptSettingsFormProps {
  initialValues: ReceiptSettings;
  onSave: (data: ReceiptSettings) => void;
  isSaving: boolean;
}

export const ReceiptSettingsForm: React.FC<ReceiptSettingsFormProps> = ({
  initialValues,
  onSave,
  isSaving,
}) => {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ReceiptSettings>({
    resolver: zodResolver(receiptSettingsSchema),
    defaultValues: initialValues,
  });

  const currentSize = watch('paperSize');

  return (
    <form onSubmit={handleSubmit(onSave)} className="space-y-6">
      <div className="border-b border-slate-100 pb-4">
        <h3 className="text-base font-bold text-slate-800">Receipt & Print Settings</h3>
        <p className="text-xs text-slate-500">Configure receipt formatting, thermal printer paper size, header and footer elements.</p>
      </div>

      {/* Paper Size Selection */}
      <div className="space-y-2">
        <label className="block text-xs font-semibold text-slate-700">Receipt Paper Size</label>
        <div className="grid grid-cols-3 gap-3">
          {(['58mm', '80mm', 'A4'] as const).map((size) => (
            <button
              type="button"
              key={size}
              onClick={() => setValue('paperSize', size, { shouldDirty: true })}
              className={`p-4 rounded-xl border-2 text-center transition-all cursor-pointer flex flex-col items-center gap-2 ${
                currentSize === size
                  ? 'border-emerald-500 bg-emerald-50/50 text-emerald-700 font-bold shadow-xs'
                  : 'border-slate-200 hover:border-slate-300 text-slate-600 bg-white'
              }`}
            >
              <Printer className="w-5 h-5" />
              <span className="text-sm">{size}</span>
            </button>
          ))}
        </div>
        {errors.paperSize && <p className="text-xs text-rose-500 mt-1">{errors.paperSize.message}</p>}
      </div>

      {/* Header Visibility Toggles */}
      <div className="space-y-3 pt-2">
        <label className="block text-xs font-semibold text-slate-700">Receipt Header Visibility Options</label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
          <label className="flex items-center gap-3 cursor-pointer text-xs font-medium text-slate-700">
            <input type="checkbox" {...register('showLogo')} className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500" />
            Show Restaurant Logo
          </label>
          <label className="flex items-center gap-3 cursor-pointer text-xs font-medium text-slate-700">
            <input type="checkbox" {...register('showRestaurantName')} className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500" />
            Show Restaurant Name
          </label>
          <label className="flex items-center gap-3 cursor-pointer text-xs font-medium text-slate-700">
            <input type="checkbox" {...register('showAddress')} className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500" />
            Show Address
          </label>
          <label className="flex items-center gap-3 cursor-pointer text-xs font-medium text-slate-700">
            <input type="checkbox" {...register('showPhone')} className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500" />
            Show Phone Number
          </label>
          <label className="flex items-center gap-3 cursor-pointer text-xs font-medium text-slate-700">
            <input type="checkbox" {...register('showGstNumber')} className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500" />
            Show GST Number
          </label>
        </div>
      </div>

      {/* Messages */}
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Header Custom Message (Optional)</label>
          <input
            type="text"
            {...register('headerMessage')}
            placeholder="Welcome to Food Corner Restaurant"
            className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
          />
          {errors.headerMessage && <p className="text-xs text-rose-500 mt-1">{errors.headerMessage.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Footer Message</label>
          <textarea
            rows={3}
            {...register('footerMessage')}
            placeholder="Thank you for visiting Food Corner Restaurant! Visit Again!"
            className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none resize-none"
          ></textarea>
          {errors.footerMessage && <p className="text-xs text-rose-500 mt-1">{errors.footerMessage.message}</p>}
        </div>
      </div>

      <div className="flex justify-end pt-4 border-t border-slate-100">
        <button
          type="submit"
          disabled={isSaving}
          className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold text-sm flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {isSaving ? 'Saving Changes...' : 'Save Receipt Settings'}
        </button>
      </div>
    </form>
  );
};
