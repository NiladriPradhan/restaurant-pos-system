export type ReceiptPaperSize = '58mm' | '80mm' | 'A4';
export type TaxType = 'exclusive' | 'inclusive';

export interface RestaurantInfoSettings {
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

export interface ReceiptSettings {
  paperSize: ReceiptPaperSize;
  showLogo: boolean;
  showRestaurantName: boolean;
  showAddress: boolean;
  showPhone: boolean;
  showGstNumber: boolean;
  headerMessage: string;
  footerMessage: string;
}

export interface TaxSettings {
  enabled: boolean;
  name: string;
  rate: number;
  type: TaxType;
}

export interface RegionalSettings {
  currency: string;
  currencySymbol: string;
  timezone: string;
  dateFormat: string;
  timeFormat: string;
}

export interface OrderSettings {
  orderPrefix: string;
  invoicePrefix: string;
  startingNumber: number;
  allowCancellation: boolean;
  allowEditing: boolean;
  requireCustomer: boolean;
  allowNegativeInventory: boolean;
}

export interface PaymentSettings {
  enabledMethods: string[];
}

export interface InventorySettings {
  lowStockAlerts: boolean;
  defaultMinStock: number;
  allowNegativeStock: boolean;
  autoStockDeduction: boolean;
}

export interface RestaurantSettings {
  _id?: string;
  restaurant: RestaurantInfoSettings;
  receipt: ReceiptSettings;
  tax: TaxSettings;
  regional: RegionalSettings;
  order: OrderSettings;
  payment: PaymentSettings;
  inventory: InventorySettings;
  // Legacy / top-level compatibility fields
  restaurantName?: string;
  logo?: string;
  address?: string;
  phone?: string;
  email?: string;
  gstNumber?: string;
  currency?: string;
  currencySymbol?: string;
  taxPercentage?: number;
  receiptFooter?: string;
  timezone?: string;
  updatedBy?: string;
  updatedAt?: string | Date;
}

export type UpdateRestaurantSettingsData = Partial<RestaurantSettings>;
