import { Schema, model, type Document, type Types } from 'mongoose';

export type PrintAction = 'print' | 'reprint';

export interface IPrintLog extends Document {
  _id: Types.ObjectId;
  order: Types.ObjectId;
  action: PrintAction;
  printedBy: Types.ObjectId;
  printedAt: Date;
}

const printLogSchema = new Schema<IPrintLog>(
  {
    order: {
      type: Schema.Types.ObjectId,
      ref: 'Order',
      required: [true, 'Order reference is required.'],
    },
    action: {
      type: String,
      enum: ['print', 'reprint'],
      required: [true, 'Print action is required.'],
    },
    printedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Printed-by user reference is required.'],
    },
    printedAt: {
      type: Date,
      default: () => new Date(),
    },
  },
  {
    timestamps: false,
    collection: 'printLogs',
  },
);

printLogSchema.index({ order: 1, printedAt: -1 });
printLogSchema.index({ printedBy: 1 });

export const PrintLog = model<IPrintLog>('PrintLog', printLogSchema);
