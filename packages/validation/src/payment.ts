import { z } from 'zod';

export const splitBreakdownSchema = z.object({
  method: z.enum(['cash', 'upi', 'card']),
  amount: z.number().min(0, 'Split amount cannot be negative.'),
});

export const processPaymentSchema = z
  .object({
    orderId: z.string().min(1, 'Order ID is required.'),
    paymentMethod: z.enum(['cash', 'upi', 'card', 'split']),
    amountReceived: z.preprocess(
      (val) => (val === '' || val === null || (typeof val === 'number' && isNaN(val)) ? undefined : val),
      z.number().min(0).optional()
    ),
    transactionId: z.string().optional().default(''),
    splitBreakdown: z.array(splitBreakdownSchema).optional(),
    notes: z.string().optional().default(''),
  })
  .refine(
    (data) => {
      if (data.paymentMethod === 'split') {
        return Array.isArray(data.splitBreakdown) && data.splitBreakdown.length >= 2;
      }
      return true;
    },
    {
      message: 'Split payment requires a valid breakdown with at least 2 methods.',
      path: ['splitBreakdown'],
    }
  );

export const refundPaymentSchema = z.object({
  reason: z.string().min(3, 'Reason must be at least 3 characters.'),
});

export type SplitBreakdownInput = z.infer<typeof splitBreakdownSchema>;
export type ProcessPaymentInput = z.infer<typeof processPaymentSchema>;
export type RefundPaymentInput = z.infer<typeof refundPaymentSchema>;
