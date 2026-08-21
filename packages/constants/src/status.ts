export const ORDER_STATUSES = {
  OPEN: 'OPEN',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
  VOIDED: 'VOIDED',
  PENDING: 'pending',
} as const;

export const KITCHEN_STATUSES = {
  NEW: 'NEW',
  ACCEPTED: 'ACCEPTED',
  PREPARING: 'PREPARING',
  READY: 'READY',
} as const;

export const PAYMENT_STATUSES = {
  UNPAID: 'UNPAID',
  PARTIAL: 'PARTIAL',
  PAID: 'PAID',
  REFUNDED: 'REFUNDED',
  VOIDED: 'VOIDED',
} as const;

export const FULFILLMENT_STATUSES = {
  PENDING: 'PENDING',
  SERVED: 'SERVED',
  COMPLETED: 'COMPLETED',
} as const;

export const ORDER_STATUS_LABELS: Record<string, string> = {
  OPEN: 'Open',
  open: 'Open',
  pending: 'Open',
  COMPLETED: 'Completed',
  completed: 'Completed',
  CANCELLED: 'Cancelled',
  cancelled: 'Cancelled',
  VOIDED: 'Voided',
  voided: 'Voided',
};

export const KITCHEN_STATUS_LABELS: Record<string, string> = {
  NEW: 'New',
  new: 'New',
  ACCEPTED: 'Accepted',
  accepted: 'Accepted',
  PREPARING: 'Preparing',
  preparing: 'Preparing',
  READY: 'Ready',
  ready: 'Ready',
};

export const PAYMENT_STATUS_LABELS: Record<string, string> = {
  UNPAID: 'Unpaid',
  unpaid: 'Unpaid',
  pending: 'Unpaid',
  PARTIAL: 'Partial',
  partial: 'Partial',
  PAID: 'Paid',
  paid: 'Paid',
  REFUNDED: 'Refunded',
  refunded: 'Refunded',
  VOIDED: 'Voided',
  voided: 'Voided',
};

export const FULFILLMENT_STATUS_LABELS: Record<string, string> = {
  PENDING: 'Pending',
  pending: 'Pending',
  SERVED: 'Served',
  served: 'Served',
  COMPLETED: 'Completed',
  completed: 'Completed',
};

