export interface ReceiptItem {
  name: string;
  quantity: number;
  price: number;
  subtotal: number;
}

export interface RestaurantInfo {
  name: string;
  logoUrl?: string;
  address?: string;
  phone?: string;
  gstNumber?: string;
  footerMessage?: string;
  website?: string;
}

export interface ReceiptData {
  orderId?: string;
  orderNumber: string;
  invoiceNumber: string;
  restaurant: RestaurantInfo;
  cashierName: string;
  customerName?: string;
  customerPhone?: string;
  date: string;
  time: string;
  dateTime: string | Date;
  items: ReceiptItem[];
  subtotal: number;
  tax: number;
  discount: number;
  grandTotal: number;
  paymentMethod: string;
  amountReceived?: number;
  change?: number;
  isReprint?: boolean;
  printCount?: number;
}

export type PaperSize = '58mm' | '80mm' | 'A4';

/** @deprecated Use PaperSize */
export type PaperWidth = '58mm' | '80mm';

export interface ReceiptApiResponse {
  orderId: string;
  orderNumber: string;
  invoiceNumber: string;
  date: string;
  time: string;
  dateTime: string;
  cashierName: string;
  customerName?: string;
  customerPhone?: string;
  restaurant: RestaurantInfo;
  items: ReceiptItem[];
  subtotal: number;
  tax: number;
  discount: number;
  grandTotal: number;
  paymentMethod: string;
  amountReceived?: number;
  change?: number;
  isReprint: boolean;
  printCount: number;
}

export function mapReceiptApiToReceiptData(data: ReceiptApiResponse): ReceiptData {
  return {
    orderId: data.orderId,
    orderNumber: data.orderNumber,
    invoiceNumber: data.invoiceNumber,
    restaurant: data.restaurant,
    cashierName: data.cashierName,
    customerName: data.customerName,
    customerPhone: data.customerPhone,
    date: data.date,
    time: data.time,
    dateTime: data.dateTime,
    items: data.items,
    subtotal: data.subtotal,
    tax: data.tax,
    discount: data.discount,
    grandTotal: data.grandTotal,
    paymentMethod: data.paymentMethod,
    amountReceived: data.amountReceived,
    change: data.change,
    isReprint: data.isReprint,
    printCount: data.printCount,
  };
}
