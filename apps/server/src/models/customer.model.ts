import { Schema, model, type Document, type Types } from 'mongoose';

export type CustomerType = 'Walk-in' | 'Registered' | 'walk-in' | 'registered' | 'regular' | 'vip';
export type CustomerStatus = 'Active' | 'Inactive' | 'Blocked' | 'active' | 'inactive' | 'blocked';
export type CustomerGender = 'Male' | 'Female' | 'Other' | 'male' | 'female' | 'other' | '';

export interface ICustomer extends Document {
  _id: Types.ObjectId;
  customerCode: string;
  customerType: CustomerType;
  name: string;
  phone: string;
  email: string;
  gender?: CustomerGender;
  dateOfBirth?: Date | null;
  address: string;
  status: CustomerStatus;
  loyaltyPoints: number;
  totalOrders: number;
  totalSpending: number;
  lastVisit?: Date | null;
  notes: string;
  createdBy?: Types.ObjectId | null;
  updatedBy?: Types.ObjectId | null;
  isDeleted: boolean;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const customerSchema = new Schema<ICustomer>(
  {
    customerCode: {
      type: String,
      required: [true, 'Customer code is required.'],
      unique: true,
      trim: true,
    },
    customerType: {
      type: String,
      default: 'Registered',
      trim: true,
    },
    name: {
      type: String,
      required: [true, 'Customer name is required.'],
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
    gender: {
      type: String,
      default: '',
      trim: true,
    },
    dateOfBirth: {
      type: Date,
      default: null,
    },
    address: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      default: 'Active',
      trim: true,
    },
    loyaltyPoints: {
      type: Number,
      default: 0,
      min: [0, 'Loyalty points cannot be negative.'],
    },
    totalOrders: {
      type: Number,
      default: 0,
      min: [0, 'Total orders cannot be negative.'],
    },
    totalSpending: {
      type: Number,
      default: 0,
      min: [0, 'Total spending cannot be negative.'],
    },
    lastVisit: {
      type: Date,
      default: null,
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: 'customers',
  },
);

customerSchema.index({ phone: 1 });
customerSchema.index({ name: 1 });
customerSchema.index({ status: 1 });
customerSchema.index({ isDeleted: 1 });

export const Customer = model<ICustomer>('Customer', customerSchema);
