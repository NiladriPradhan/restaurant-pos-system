import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { restaurantInfoSchema } from '@restaurant-pos/validation';
import type { RestaurantInfoSettings } from '@restaurant-pos/types';
import { LogoUploader } from './LogoUploader';
import { Save } from 'lucide-react';

interface RestaurantSettingsFormProps {
  initialValues: RestaurantInfoSettings;
  onSave: (data: RestaurantInfoSettings) => void;
  onLogoUpload: (base64: string) => void;
  onLogoRemove: () => void;
  isSaving: boolean;
}

export const RestaurantSettingsForm: React.FC<RestaurantSettingsFormProps> = ({
  initialValues,
  onSave,
  onLogoUpload,
  onLogoRemove,
  isSaving,
}) => {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<RestaurantInfoSettings>({
    resolver: zodResolver(restaurantInfoSchema),
    defaultValues: initialValues,
  });

  const logoUrl = watch('logo');

  const handleUpload = (base64Data: string) => {
    setValue('logo', base64Data, { shouldDirty: true });
    onLogoUpload(base64Data);
  };

  const handleRemove = () => {
    setValue('logo', '', { shouldDirty: true });
    onLogoRemove();
  };

  return (
    <form onSubmit={handleSubmit(onSave)} className="space-y-6">
      <div className="border-b border-slate-100 pb-4">
        <h3 className="text-base font-bold text-slate-800">Restaurant Information</h3>
        <p className="text-xs text-slate-500">Configure core identity, contact details, and location for your restaurant.</p>
      </div>

      <LogoUploader
        logoUrl={logoUrl}
        onUpload={handleUpload}
        onRemove={handleRemove}
        isUploading={isSaving}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Restaurant Name *</label>
          <input
            type="text"
            {...register('name')}
            placeholder="Food Corner Restaurant"
            className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
          />
          {errors.name && <p className="text-xs text-rose-500 mt-1">{errors.name.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">GST Number</label>
          <input
            type="text"
            {...register('gstNumber')}
            placeholder="19ABCDE1234F1Z5"
            className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none uppercase font-mono"
          />
          {errors.gstNumber && <p className="text-xs text-rose-500 mt-1">{errors.gstNumber.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
          <input
            type="text"
            {...register('phone')}
            placeholder="+91 98765 43210"
            className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
          />
          {errors.phone && <p className="text-xs text-rose-500 mt-1">{errors.phone.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
          <input
            type="email"
            {...register('email')}
            placeholder="contact@foodcorner.example"
            className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
          />
          {errors.email && <p className="text-xs text-rose-500 mt-1">{errors.email.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Website</label>
          <input
            type="text"
            {...register('website')}
            placeholder="www.foodcorner.example"
            className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
          />
          {errors.website && <p className="text-xs text-rose-500 mt-1">{errors.website.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">PIN / ZIP Code</label>
          <input
            type="text"
            {...register('pinCode')}
            placeholder="700016"
            className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
          />
          {errors.pinCode && <p className="text-xs text-rose-500 mt-1">{errors.pinCode.message}</p>}
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 mb-1">Street Address</label>
          <input
            type="text"
            {...register('address')}
            placeholder="12 Park Street"
            className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
          />
          {errors.address && <p className="text-xs text-rose-500 mt-1">{errors.address.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
          <input
            type="text"
            {...register('city')}
            placeholder="Kolkata"
            className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
          />
          {errors.city && <p className="text-xs text-rose-500 mt-1">{errors.city.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">State</label>
          <input
            type="text"
            {...register('state')}
            placeholder="West Bengal"
            className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
          />
          {errors.state && <p className="text-xs text-rose-500 mt-1">{errors.state.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Country</label>
          <input
            type="text"
            {...register('country')}
            placeholder="India"
            className="w-full px-3.5 py-2 text-sm bg-slate-50 border rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
          />
          {errors.country && <p className="text-xs text-rose-500 mt-1">{errors.country.message}</p>}
        </div>
      </div>

      <div className="flex justify-end pt-4 border-t border-slate-100">
        <button
          type="submit"
          disabled={isSaving}
          className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold text-sm flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {isSaving ? 'Saving Changes...' : 'Save Restaurant Info'}
        </button>
      </div>
    </form>
  );
};
