import { Schema, model, type Document, type Types } from 'mongoose';

export type ExpensePaymentMethod = 'cash' | 'upi' | 'card' | 'bank-transfer' | 'other';

export interface IExpense extends Document {
  _id: Types.ObjectId;
  title: string;
  category: string;
  amount: number;
  expenseDate: Date;
  paymentMethod: ExpensePaymentMethod;
  description: string;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const expenseSchema = new Schema<IExpense>(
  {
    title: {
      type: String,
      required: [true, 'Expense title is required.'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Expense category is required.'],
      trim: true,
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required.'],
      min: [0, 'Amount cannot be negative.'],
    },
    expenseDate: {
      type: Date,
      required: [true, 'Expense date is required.'],
      default: () => new Date(),
    },
    paymentMethod: {
      type: String,
      required: [true, 'Payment method is required.'],
      enum: {
        values: ['cash', 'upi', 'card', 'bank-transfer', 'other'],
        message: '{VALUE} is not a valid payment method.',
      },
      default: 'cash',
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Created-by user reference is required.'],
    },
  },
  {
    timestamps: true,
    collection: 'expenses',
  },
);

expenseSchema.index({ expenseDate: -1 });
expenseSchema.index({ category: 1 });
expenseSchema.index({ createdBy: 1 });

export const Expense = model<IExpense>('Expense', expenseSchema);
