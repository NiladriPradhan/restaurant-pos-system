import { Schema, model, type Document, type Types } from 'mongoose';

export type PaymentMethod = 'cash' | 'upi' | 'card' | 'split';
export type PaymentStatus = 'paid' | 'refunded' | 'failed';

export interface ISplitBreakdown {
  method: 'cash' | 'upi' | 'card';
  amount: number;
}

export interface IPayment extends Document {
  _id: Types.ObjectId;
  order: Types.ObjectId;
  billNumber: string;
  amount: number;
  paymentMethod: PaymentMethod;
  amountReceived: number;
  changeReturned: number;
  splitBreakdown: ISplitBreakdown[];
  transactionId: string;
  status: PaymentStatus;
  receivedBy: Types.ObjectId;
  paymentDate: Date;
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

const splitBreakdownSchema = new Schema<ISplitBreakdown>(
  {
    method: {
      type: String,
      required: true,
      enum: ['cash', 'upi', 'card'],
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: false }
);

const paymentSchema = new Schema<IPayment>(
  {
    order: {
      type: Schema.Types.ObjectId,
      ref: 'Order',
      required: [true, 'Order reference is required.'],
    },
    billNumber: {
      type: String,
      required: [true, 'Bill number is required.'],
      unique: true,
      trim: true,
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required.'],
      min: [0, 'Amount cannot be negative.'],
    },
    paymentMethod: {
      type: String,
      required: [true, 'Payment method is required.'],
      enum: {
        values: ['cash', 'upi', 'card', 'split'],
        message: '{VALUE} is not a valid payment method.',
      },
    },
    amountReceived: {
      type: Number,
      default: 0,
      min: [0, 'Amount received cannot be negative.'],
    },
    changeReturned: {
      type: Number,
      default: 0,
      min: [0, 'Change returned cannot be negative.'],
    },
    splitBreakdown: {
      type: [splitBreakdownSchema],
      default: [],
    },
    transactionId: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: ['paid', 'refunded', 'failed'],
      default: 'paid',
    },
    receivedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Received-by user reference is required.'],
    },
    paymentDate: {
      type: Date,
      default: () => new Date(),
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
    collection: 'payments',
  }
);

paymentSchema.index({ order: 1 });
paymentSchema.index({ paymentMethod: 1 });
paymentSchema.index({ status: 1 });
paymentSchema.index({ paymentDate: -1 });
paymentSchema.index({ paymentDate: -1, status: 1 });

export const Payment = model<IPayment>('Payment', paymentSchema);
