import { Schema, model, type Document, Types } from 'mongoose';

export interface IRestaurantInfo {
  name: string;
  logo: string;
  address: string;
  city: string;
  state: string;
  country: string;
  pinCode: string;
  phone: string;
  email: string;
  website: string;
  gstNumber: string;
}

export interface IReceiptSettings {
  paperSize: '58mm' | '80mm' | 'A4';
  showLogo: boolean;
  showRestaurantName: boolean;
  showAddress: boolean;
  showPhone: boolean;
  showGstNumber: boolean;
  headerMessage: string;
  footerMessage: string;
}

export interface ITaxSettings {
  enabled: boolean;
  name: string;
  rate: number;
  type: 'exclusive' | 'inclusive';
}

export interface IRegionalSettings {
  currency: string;
  currencySymbol: string;
  timezone: string;
  dateFormat: string;
  timeFormat: string;
}

export interface IOrderSettings {
  orderPrefix: string;
  invoicePrefix: string;
  startingNumber: number;
  allowCancellation: boolean;
  allowEditing: boolean;
  requireCustomer: boolean;
  allowNegativeInventory: boolean;
}

export interface IPaymentSettings {
  enabledMethods: string[];
}

export interface IInventorySettings {
  lowStockAlerts: boolean;
  defaultMinStock: number;
  allowNegativeStock: boolean;
  autoStockDeduction: boolean;
}

export interface ISettings extends Document {
  restaurant: IRestaurantInfo;
  receipt: IReceiptSettings;
  tax: ITaxSettings;
  regional: IRegionalSettings;
  order: IOrderSettings;
  payment: IPaymentSettings;
  inventory: IInventorySettings;

  // Legacy / top-level field properties for backwards compatibility
  restaurantName: string;
  logo: string;
  address: string;
  phone: string;
  email: string;
  gstNumber: string;
  currency: string;
  taxPercentage: number;
  receiptFooter: string;
  printerName: string;
  timezone: string;

  updatedBy?: Types.ObjectId;
  updatedAt: Date;
}

const settingsSchema = new Schema<ISettings>(
  {
    restaurant: {
      name: { type: String, required: true, trim: true, default: 'Food Corner Restaurant' },
      logo: { type: String, default: '' },
      address: { type: String, trim: true, default: '12 Park Street' },
      city: { type: String, trim: true, default: 'Kolkata' },
      state: { type: String, trim: true, default: 'West Bengal' },
      country: { type: String, trim: true, default: 'India' },
      pinCode: { type: String, trim: true, default: '700016' },
      phone: { type: String, trim: true, default: '+91 98765 43210' },
      email: { type: String, trim: true, lowercase: true, default: 'contact@foodcorner.example' },
      website: { type: String, trim: true, default: 'www.foodcorner.example' },
      gstNumber: { type: String, trim: true, default: '19ABCDE1234F1Z5' },
    },
    receipt: {
      paperSize: { type: String, enum: ['58mm', '80mm', 'A4'], default: '80mm' },
      showLogo: { type: Boolean, default: true },
      showRestaurantName: { type: Boolean, default: true },
      showAddress: { type: Boolean, default: true },
      showPhone: { type: Boolean, default: true },
      showGstNumber: { type: Boolean, default: true },
      headerMessage: { type: String, trim: true, default: 'Welcome to Food Corner Restaurant' },
      footerMessage: { type: String, trim: true, default: 'Thank you for visiting Food Corner Restaurant! Visit Again!' },
    },
    tax: {
      enabled: { type: Boolean, default: true },
      name: { type: String, trim: true, default: 'GST' },
      rate: { type: Number, default: 5, min: 0, max: 100 },
      type: { type: String, enum: ['exclusive', 'inclusive'], default: 'exclusive' },
    },
    regional: {
      currency: { type: String, trim: true, default: 'INR' },
      currencySymbol: { type: String, trim: true, default: '₹' },
      timezone: { type: String, trim: true, default: 'Asia/Kolkata' },
      dateFormat: { type: String, trim: true, default: 'DD/MM/YYYY' },
      timeFormat: { type: String, trim: true, default: '12 Hour' },
    },
    order: {
      orderPrefix: { type: String, trim: true, default: 'ORD' },
      invoicePrefix: { type: String, trim: true, default: 'INV' },
      startingNumber: { type: Number, default: 1001 },
      allowCancellation: { type: Boolean, default: true },
      allowEditing: { type: Boolean, default: true },
      requireCustomer: { type: Boolean, default: false },
      allowNegativeInventory: { type: Boolean, default: false },
    },
    payment: {
      enabledMethods: {
        type: [String],
        default: ['cash', 'upi', 'card', 'debit'],
      },
    },
    inventory: {
      lowStockAlerts: { type: Boolean, default: true },
      defaultMinStock: { type: Number, default: 10, min: 0 },
      allowNegativeStock: { type: Boolean, default: false },
      autoStockDeduction: { type: Boolean, default: true },
    },
    // Legacy top-level fields for backwards compatibility
    restaurantName: { type: String, trim: true, default: 'Food Corner Restaurant' },
    logo: { type: String, default: '' },
    address: { type: String, trim: true, default: '12 Park Street' },
    phone: { type: String, trim: true, default: '+91 98765 43210' },
    email: { type: String, trim: true, lowercase: true, default: 'contact@foodcorner.example' },
    gstNumber: { type: String, trim: true, default: '19ABCDE1234F1Z5' },
    currency: { type: String, trim: true, default: 'INR' },
    taxPercentage: { type: Number, default: 5, min: 0, max: 100 },
    receiptFooter: { type: String, trim: true, default: 'Thank you for visiting Food Corner Restaurant! Visit Again!' },
    printerName: { type: String, trim: true, default: 'default' },
    timezone: { type: String, trim: true, default: 'Asia/Kolkata' },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  {
    timestamps: { createdAt: false, updatedAt: true },
    collection: 'settings',
  },
);

export const Settings = model<ISettings>('Settings', settingsSchema);
