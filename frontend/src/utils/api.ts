export interface LineItem {
  id: string;
  name: string;
  amount: number;
  quantity?: number;
  unit_price?: number;
}

export interface Receipt {
  id: string;
  image_path: string;
  merchant: string | null;
  date: string | null;
  line_items: LineItem[];
  subtotal: number | null;
  tax: number | null;
  tip: number | null;
  total: number | null;
  confidence: 'high' | 'medium' | 'low';
  confidence_notes: string | null;
  parse_error: string | null;
  created_at: string;
  updated_at: string;
}

const BASE = '/api/receipts';

export async function uploadReceiptImage(file: File): Promise<Receipt> {
  const form = new FormData();
  form.append('image', file);
  const res = await fetch(BASE, { method: 'POST', body: form });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Upload failed' }));
    throw new Error(err.error || 'Upload failed');
  }
  return res.json();
}

export async function fetchReceipts(): Promise<Receipt[]> {
  const res = await fetch(BASE);
  if (!res.ok) throw new Error('Failed to fetch receipts');
  return res.json();
}

export async function fetchReceipt(id: string): Promise<Receipt> {
  const res = await fetch(`${BASE}/${id}`);
  if (!res.ok) throw new Error('Receipt not found');
  return res.json();
}

export async function updateReceipt(id: string, payload: Partial<Omit<Receipt, 'id' | 'image_path' | 'created_at' | 'updated_at' | 'confidence' | 'confidence_notes' | 'parse_error'>>): Promise<Receipt> {
  const res = await fetch(`${BASE}/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Update failed' }));
    throw new Error(err.error || 'Update failed');
  }
  return res.json();
}

export async function deleteReceipt(id: string): Promise<void> {
  const res = await fetch(`${BASE}/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Delete failed');
}
