export type CustomerType = 'Walk-in' | 'Registered' | 'walk-in' | 'registered' | 'regular' | 'vip';
export type CustomerStatus = 'Active' | 'Inactive' | 'Blocked' | 'active' | 'inactive' | 'blocked';
export type CustomerGender = 'Male' | 'Female' | 'Other' | 'male' | 'female' | 'other' | '';

export interface Customer {
  _id: string;
  id?: string;
  customerCode: string;
  name: string;
  phone?: string;
  email?: string;
  gender?: CustomerGender;
  dateOfBirth?: string;
  address?: string;
  customerType: CustomerType;
  status: CustomerStatus;
  loyaltyPoints: number;
  totalOrders: number;
  totalSpending: number;
  totalSpent?: number;
  lastVisit?: string;
  notes?: string;
  createdBy?: { id: string; fullName: string; email: string } | null;
  updatedBy?: { id: string; fullName: string; email: string } | null;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  customerType?: string;
  status?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface CreateCustomerData {
  name: string;
  phone?: string;
  email?: string;
  gender?: CustomerGender;
  dateOfBirth?: string;
  address?: string;
  customerType?: CustomerType;
  status?: CustomerStatus;
  loyaltyPoints?: number;
  notes?: string;
}

export interface UpdateCustomerData {
  name?: string;
  phone?: string;
  email?: string;
  gender?: CustomerGender;
  dateOfBirth?: string;
  address?: string;
  customerType?: CustomerType;
  status?: CustomerStatus;
  loyaltyPoints?: number;
  notes?: string;
}
