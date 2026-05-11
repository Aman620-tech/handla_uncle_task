import { z } from 'zod';

export const LineItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  amount: z.number(),
  quantity: z.number().optional(),
  unit_price: z.number().optional(),
});

export const ParsedReceiptSchema = z.object({
  merchant: z.string().nullable(),
  date: z.string().nullable(),
  line_items: z.array(LineItemSchema),
  subtotal: z.number().nullable(),
  tax: z.number().nullable(),
  tip: z.number().nullable(),
  total: z.number().nullable(),
  confidence: z.enum(['high', 'medium', 'low']),
  confidence_notes: z.string().nullable(),
});

export const UpdateReceiptSchema = z.object({
  merchant: z.string().nullable().optional(),
  date: z.string().nullable().optional(),
  line_items: z.array(LineItemSchema).optional(),
  subtotal: z.number().nullable().optional(),
  tax: z.number().nullable().optional(),
  tip: z.number().nullable().optional(),
  total: z.number().nullable().optional(),
});

export type LineItem = z.infer<typeof LineItemSchema>;
export type ParsedReceipt = z.infer<typeof ParsedReceiptSchema>;
export type UpdateReceiptPayload = z.infer<typeof UpdateReceiptSchema>;
