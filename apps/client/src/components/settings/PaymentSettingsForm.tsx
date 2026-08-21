import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { paymentSettingsSchema } from '@restaurant-pos/validation';
import type { PaymentSettings } from '@restaurant-pos/types';
import { Save, CreditCard, Banknote, QrCode, CreditCard as CardIcon } from 'lucide-react';

interface PaymentSettingsFormProps {
  initialValues: PaymentSettings;
  onSave: (data: PaymentSettings) => void;
  isSaving: boolean;
}

const AVAILABLE_PAYMENT_METHODS = [
  { id: 'cash', label: 'Cash', icon: Banknote, description: 'Physical cash payments at checkout' },
  { id: 'upi', label: 'UPI / QR Code', icon: QrCode, description: 'GPay, PhonePe, Paytm & BHIM UPI transfers' },
  { id: 'card', label: 'Credit Card', icon: CreditCard, description: 'POS card terminal credit transactions' },
  { id: 'debit', label: 'Debit Card', icon: CardIcon, description: 'Direct debit card swipe & chip payments' },
];

export const PaymentSettingsForm: React.FC<PaymentSettingsFormProps> = ({
  initialValues,
  onSave,
  isSaving,
}) => {
  const {
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<PaymentSettings>({
    resolver: zodResolver(paymentSettingsSchema),
    defaultValues: initialValues,
  });

  const enabledMethods = watch('enabledMethods') || [];

  const toggleMethod = (methodId: string) => {
    const exists = enabledMethods.includes(methodId);
    let updated: string[];
    if (exists) {
      if (enabledMethods.length <= 1) return; // Must have at least 1 enabled method
      updated = enabledMethods.filter((id) => id !== methodId);
    } else {
      updated = [...enabledMethods, methodId];
    }
    setValue('enabledMethods', updated, { shouldDirty: true });
  };

  return (
    <form onSubmit={handleSubmit(onSave)} className="space-y-6">
      <div className="border-b border-slate-100 pb-4">
        <h3 className="text-base font-bold text-slate-800">Payment Settings</h3>
        <p className="text-xs text-slate-500">Configure enabled payment methods for POS checkout. Only enabled options appear in the payment dialog.</p>
      </div>

      <div className="space-y-3">
        <label className="block text-xs font-semibold text-slate-700">Available Payment Options</label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {AVAILABLE_PAYMENT_METHODS.map((method) => {
            const isEnabled = enabledMethods.includes(method.id);
            const IconComponent = method.icon;
            return (
              <div
                key={method.id}
                onClick={() => toggleMethod(method.id)}
                className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-start gap-3.5 ${
                  isEnabled
                    ? 'border-emerald-500 bg-emerald-50/40 shadow-xs'
                    : 'border-slate-200 bg-white hover:border-slate-300 opacity-60'
                }`}
              >
                <div
                  className={`p-2.5 rounded-xl shrink-0 ${
                    isEnabled ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-400'
                  }`}
                >
                  <IconComponent className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className={`text-sm font-bold ${isEnabled ? 'text-slate-900' : 'text-slate-500'}`}>
                      {method.label}
                    </span>
                    <input
                      type="checkbox"
                      checked={isEnabled}
                      onChange={() => {}} // handled by parent onClick
                      className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500 cursor-pointer pointer-events-none"
                    />
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{method.description}</p>
                </div>
              </div>
            );
          })}
        </div>
        {errors.enabledMethods && <p className="text-xs text-rose-500 mt-1">{errors.enabledMethods.message}</p>}
      </div>

      <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800">
        <span className="font-bold">Note:</span> Disabling a payment method hides it from future POS transactions. Existing historical orders and payment logs will preserve their original payment method.
      </div>

      <div className="flex justify-end pt-4 border-t border-slate-100">
        <button
          type="submit"
          disabled={isSaving}
          className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold text-sm flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {isSaving ? 'Saving Changes...' : 'Save Payment Settings'}
        </button>
      </div>
    </form>
  );
};
