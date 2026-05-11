import mongoose, { Schema, Document } from 'mongoose';

export interface ILineItem {
  id: string;
  name: string;
  amount: number;
  quantity?: number | null;
  unit_price?: number | null;
}

export interface IReceipt extends Document {
  image_path: string;
  merchant: string | null;
  date: string | null;
  line_items: ILineItem[];
  subtotal: number | null;
  tax: number | null;
  tip: number | null;
  total: number | null;
  confidence: 'high' | 'medium' | 'low';
  confidence_notes: string | null;
  raw_llm_output: string;
  parse_error: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const LineItemSchema = new Schema<ILineItem>(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    amount: { type: Number, required: true },
    quantity: { type: Number, default: null },
    unit_price: { type: Number, default: null },
  },
  { _id: false }
);

const ReceiptSchema = new Schema<IReceipt>(
  {
    image_path: { type: String, required: true },
    merchant: { type: String, default: null },
    date: { type: String, default: null },
    line_items: { type: [LineItemSchema], default: [] },
    subtotal: { type: Number, default: null },
    tax: { type: Number, default: null },
    tip: { type: Number, default: null },
    total: { type: Number, default: null },
    confidence: { type: String, enum: ['high', 'medium', 'low'], default: 'low' },
    confidence_notes: { type: String, default: null },
    raw_llm_output: { type: String, default: '' },
    parse_error: { type: String, default: null },
  },
  { timestamps: true }
);

export const Receipt = mongoose.model<IReceipt>('Receipt', ReceiptSchema);
