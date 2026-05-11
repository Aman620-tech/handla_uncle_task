import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Save, Plus, Trash2, AlertTriangle, CheckCircle, AlertCircle, Info, X } from 'lucide-react';
import { fetchReceipt, updateReceipt, deleteReceipt, type Receipt, type LineItem } from '../utils/api';
import { v4 as uuidv4 } from 'uuid';

function InlineText({ value, placeholder, onChange, className = '' }: {
  value: string;
  placeholder: string;
  onChange: (v: string) => void;
  className?: string;
}) {
  return (
    <input
      type="text"
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className={`inline-edit w-full ${className}`}
    />
  );
}

function InlineNumber({ value, onChange, className = '' }: {
  value: string;
  onChange: (v: string) => void;
  className?: string;
}) {
  return (
    <input
      type="number"
      value={value}
      step="0.01"
      onChange={(e) => onChange(e.target.value)}
      className={`inline-edit text-right ${className}`}
      style={{ width: '80px' }}
    />
  );
}

function ConfidenceBadge({ level, notes }: { level: string; notes: string | null }) {
  const config = {
    high: { icon: CheckCircle, label: 'High confidence', color: '#059669', bg: '#ECFDF5' },
    medium: { icon: AlertCircle, label: 'Medium confidence', color: '#D97706', bg: '#FFFBEB' },
    low: { icon: AlertTriangle, label: 'Low confidence', color: '#DC2626', bg: '#FEF2F2' },
  }[level] || { icon: Info, label: 'Unknown', color: '#6B7280', bg: '#F9FAFB' };

  const Icon = config.icon;

  return (
    <div className="rounded-lg p-3 flex items-start gap-2.5" style={{ backgroundColor: config.bg, border: `1px solid ${config.color}20` }}>
      <Icon size={15} style={{ color: config.color, flexShrink: 0, marginTop: 1 }} />
      <div className="text-sm">
        <span className="font-medium" style={{ color: config.color }}>{config.label}</span>
        {notes && <p className="mt-0.5" style={{ color: '#6B6460' }}>{notes}</p>}
      </div>
    </div>
  );
}

function ParseErrorBanner({ error }: { error: string }) {
  return (
    <div className="rounded-lg p-4 mb-6" style={{ backgroundColor: '#FEF2F2', border: '1px solid #FECACA' }}>
      <div className="flex items-start gap-2">
        <AlertTriangle size={16} style={{ color: '#DC2626', flexShrink: 0, marginTop: 1 }} />
        <div className="text-sm">
          <p className="font-medium" style={{ color: '#DC2626' }}>Parsing had issues</p>
          <p className="mt-0.5" style={{ color: '#6B6460' }}>Some fields may be missing. Please review and fill in manually.</p>
        </div>
      </div>
    </div>
  );
}

export default function ReceiptDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const [merchant, setMerchant] = useState('');
  const [date, setDate] = useState('');
  const [lineItems, setLineItems] = useState<LineItem[]>([]);
  const [subtotal, setSubtotal] = useState('');
  const [tax, setTax] = useState('');
  const [tip, setTip] = useState('');
  const [total, setTotal] = useState('');

  useEffect(() => {
    if (!id) return;
    fetchReceipt(id)
      .then((r) => {
        setReceipt(r);
        setMerchant(r.merchant ?? '');
        setDate(r.date ?? '');
        setLineItems(r.line_items);
        setSubtotal(r.subtotal != null ? String(r.subtotal) : '');
        setTax(r.tax != null ? String(r.tax) : '');
        setTip(r.tip != null ? String(r.tip) : '');
        setTotal(r.total != null ? String(r.total) : '');
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSave = useCallback(async () => {
    if (!id) return;
    setSaving(true);
    setSaved(false);
    try {
      await updateReceipt(id, {
        merchant: merchant || null,
        date: date || null,
        line_items: lineItems,
        subtotal: subtotal !== '' ? parseFloat(subtotal) : null,
        tax: tax !== '' ? parseFloat(tax) : null,
        tip: tip !== '' ? parseFloat(tip) : null,
        total: total !== '' ? parseFloat(total) : null,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  }, [id, merchant, date, lineItems, subtotal, tax, tip, total]);

  const addLineItem = () => {
    setLineItems((prev) => [...prev, { id: uuidv4().slice(0, 8), name: '', amount: 0 }]);
  };

  const updateLineItem = (idx: number, field: keyof LineItem, val: string | number) => {
    setLineItems((prev) => prev.map((item, i) => i === idx ? { ...item, [field]: val } : item));
  };

  const removeLineItem = (idx: number) => {
    setLineItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleDelete = async () => {
    if (!id) return;
    try {
      await deleteReceipt(id);
      navigate('/receipts');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Delete failed');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-8 h-8 rounded-full animate-spin-slow" style={{ border: '2px solid var(--border)', borderTopColor: 'var(--amber)' }} />
      </div>
    );
  }

  if (error && !receipt) {
    return (
      <div className="text-center py-24">
        <AlertTriangle size={32} className="mx-auto mb-3" style={{ color: 'var(--red)' }} />
        <p style={{ color: 'var(--red)' }}>{error}</p>
        <Link to="/receipts" className="mt-4 inline-block text-sm underline" style={{ color: '#6B6460' }}>← Back to receipts</Link>
      </div>
    );
  }

  if (!receipt) return null;

  const lineItemsTotal = lineItems.reduce((sum, item) => sum + (item.amount || 0), 0);

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-8 animate-fade-up">
        <Link to="/receipts" className="flex items-center gap-2 text-sm" style={{ color: '#9C9490' }}>
          <ArrowLeft size={14} />
          Receipts
        </Link>
        <div className="flex items-center gap-2">
          {confirmDelete ? (
            <>
              <span className="text-sm mr-1" style={{ color: '#DC2626' }}>Delete this receipt?</span>
              <button onClick={handleDelete} className="px-3 py-1.5 rounded text-sm font-medium text-white" style={{ backgroundColor: '#DC2626' }}>Confirm</button>
              <button onClick={() => setConfirmDelete(false)} className="px-3 py-1.5 rounded text-sm font-medium" style={{ color: 'var(--ink)', border: '1px solid var(--border)' }}>Cancel</button>
            </>
          ) : (
            <button onClick={() => setConfirmDelete(true)} className="p-2 rounded" style={{ color: '#C4BDB5' }} title="Delete receipt">
              <Trash2 size={15} />
            </button>
          )}
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white transition-opacity"
            style={{ backgroundColor: saved ? '#059669' : 'var(--ink)', opacity: saving ? 0.7 : 1 }}
          >
            {saving ? <div className="w-4 h-4 rounded-full animate-spin-slow" style={{ border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white' }} /> : saved ? <CheckCircle size={14} /> : <Save size={14} />}
            {saving ? 'Saving…' : saved ? 'Saved' : 'Save changes'}
          </button>
        </div>
      </div>

      {receipt.parse_error && <ParseErrorBanner error={receipt.parse_error} />}

      <div className="rounded-2xl receipt-shadow overflow-hidden animate-fade-up stagger-1" style={{ backgroundColor: 'var(--receipt-bg)' }}>
        <div className="receipt-edge" />
        <div className="px-8 py-6">
          <div className="mb-6 pb-6" style={{ borderBottom: '1px dashed var(--border)' }}>
            <label className="block text-xs font-medium uppercase tracking-wider mb-1.5" style={{ color: '#9C9490' }}>Merchant</label>
            <InlineText
              value={merchant}
              placeholder="Unknown merchant"
              onChange={setMerchant}
              className="font-display text-2xl w-full"
            />
          </div>

          <div className="grid grid-cols-2 gap-6 mb-6 pb-6" style={{ borderBottom: '1px dashed var(--border)' }}>
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider mb-1.5" style={{ color: '#9C9490' }}>Date</label>
              <InlineText value={date} placeholder="—" onChange={setDate} className="text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider mb-1.5" style={{ color: '#9C9490' }}>Confidence</label>
              <ConfidenceBadge level={receipt.confidence} notes={receipt.confidence_notes} />
            </div>
          </div>

          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <label className="text-xs font-medium uppercase tracking-wider" style={{ color: '#9C9490' }}>Line Items</label>
              <div className="text-xs font-mono" style={{ color: '#9C9490' }}>
                {lineItems.length} items · ${lineItemsTotal.toFixed(2)}
              </div>
            </div>

            <div className="space-y-1">
              <div className="grid text-xs font-medium uppercase tracking-wider mb-2 px-1" style={{ gridTemplateColumns: '1fr 80px 24px', color: '#9C9490' }}>
                <span>Item</span>
                <span className="text-right">Amount</span>
                <span />
              </div>

              {lineItems.map((item, i) => (
                <div
                  key={item.id}
                  className="grid items-center gap-2 px-1 py-1 rounded-lg group"
                  style={{ gridTemplateColumns: '1fr 80px 24px' }}
                >
                  <InlineText
                    value={item.name}
                    placeholder="Item name"
                    onChange={(v) => updateLineItem(i, 'name', v)}
                    className="text-sm"
                  />
                  <div className="flex items-center justify-end gap-0.5">
                    <span className="text-sm" style={{ color: '#9C9490' }}>$</span>
                    <InlineNumber
                      value={String(item.amount)}
                      onChange={(v) => updateLineItem(i, 'amount', parseFloat(v) || 0)}
                    />
                  </div>
                  <button
                    onClick={() => removeLineItem(i)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity p-0.5 rounded"
                    style={{ color: '#DC2626' }}
                  >
                    <X size={13} />
                  </button>
                </div>
              ))}

              <button
                onClick={addLineItem}
                className="flex items-center gap-1.5 text-sm mt-2 px-1 py-1 rounded transition-colors"
                style={{ color: 'var(--amber)' }}
              >
                <Plus size={14} />
                Add item
              </button>
            </div>
          </div>

          <div className="pt-6 space-y-2" style={{ borderTop: '1px dashed var(--border)' }}>
            {[
              { label: 'Subtotal', value: subtotal, set: setSubtotal },
              { label: 'Tax', value: tax, set: setTax },
              { label: 'Tip', value: tip, set: setTip },
            ].map(({ label, value, set }) => (
              <div key={label} className="flex items-center justify-between">
                <span className="text-sm" style={{ color: '#6B6460' }}>{label}</span>
                <div className="flex items-center gap-0.5">
                  <span className="text-sm" style={{ color: '#9C9490' }}>$</span>
                  <InlineNumber value={value} onChange={set} />
                </div>
              </div>
            ))}

            <div className="flex items-center justify-between pt-3 mt-1" style={{ borderTop: '2px solid var(--border)' }}>
              <span className="font-semibold" style={{ color: 'var(--ink)' }}>Total</span>
              <div className="flex items-center gap-0.5">
                <span className="font-semibold" style={{ color: 'var(--ink)' }}>$</span>
                <input
                  type="number"
                  value={total}
                  step="0.01"
                  onChange={(e) => setTotal(e.target.value)}
                  className="inline-edit text-right font-mono font-semibold text-lg"
                  style={{ width: '90px', color: 'var(--ink)' }}
                />
              </div>
            </div>
          </div>
        </div>
        <div className="receipt-edge rotate-180" />
      </div>

      {receipt.image_path && (
        <div className="mt-6 rounded-xl overflow-hidden animate-fade-up stagger-2" style={{ border: '1px solid var(--border)' }}>
          <div className="px-4 py-3 text-xs font-medium uppercase tracking-wider" style={{ color: '#9C9490', borderBottom: '1px solid var(--border)', backgroundColor: 'var(--receipt-bg)' }}>
            Original image
          </div>
          <img src={receipt.image_path} alt="Receipt" className="w-full object-contain max-h-96" style={{ backgroundColor: '#F0EDE8' }} />
        </div>
      )}

      {error && (
        <div className="mt-4 p-3 rounded-lg text-sm" style={{ backgroundColor: '#FEF2F2', color: 'var(--red)', border: '1px solid #FECACA' }}>
          {error}
        </div>
      )}
    </div>
  );
}
