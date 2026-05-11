import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Receipt, ChevronRight, AlertTriangle } from 'lucide-react';
import { fetchReceipts, type Receipt as ReceiptType } from '../utils/api';

function ConfidenceDot({ level }: { level: string }) {
  const color = level === 'high' ? '#059669' : level === 'medium' ? '#D97706' : '#DC2626';
  return <span className="inline-block w-2 h-2 rounded-full" style={{ backgroundColor: color }} />;
}

function formatDate(d: string | null) {
  if (!d) return '—';
  try { return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }
  catch { return d; }
}

function formatAmount(n: number | null) {
  if (n === null) return '—';
  return `$${n.toFixed(2)}`;
}

export default function ReceiptsPage() {
  const [receipts, setReceipts] = useState<ReceiptType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchReceipts()
      .then(setReceipts)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-8 h-8 rounded-full animate-spin-slow" style={{ border: '2px solid var(--border)', borderTopColor: 'var(--amber)' }} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-24">
        <AlertTriangle size={32} className="mx-auto mb-3" style={{ color: 'var(--red)' }} />
        <p style={{ color: 'var(--red)' }}>{error}</p>
      </div>
    );
  }

  if (receipts.length === 0) {
    return (
      <div className="text-center py-24">
        <Receipt size={40} className="mx-auto mb-4" style={{ color: 'var(--border)' }} />
        <p className="font-display text-xl mb-2" style={{ color: 'var(--ink)' }}>No receipts yet</p>
        <p className="text-sm mb-6" style={{ color: '#9C9490' }}>Upload your first receipt to get started.</p>
        <Link to="/" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium text-white" style={{ backgroundColor: 'var(--ink)' }}>
          Upload receipt
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-display text-3xl" style={{ color: 'var(--ink)' }}>Saved Receipts</h1>
        <Link to="/" className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white" style={{ backgroundColor: 'var(--ink)' }}>
          + Upload new
        </Link>
      </div>

      <div className="space-y-3">
        {receipts.map((r, i) => (
          <Link
            key={r.id}
            to={`/receipts/${r.id}`}
            className="flex items-center gap-4 p-4 rounded-xl transition-all hover:receipt-shadow animate-fade-up"
            style={{ backgroundColor: 'var(--receipt-bg)', border: '1px solid var(--border)', animationDelay: `${i * 0.04}s`, opacity: 0 }}
          >
            <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100">
              <img src={r.image_path} alt="receipt" className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <span className="font-medium truncate" style={{ color: 'var(--ink)' }}>
                  {r.merchant || 'Unknown merchant'}
                </span>
                <ConfidenceDot level={r.confidence} />
              </div>
              <span className="text-sm" style={{ color: '#9C9490' }}>{formatDate(r.date)}</span>
            </div>
            <div className="text-right flex-shrink-0">
              <div className="font-mono font-medium" style={{ color: 'var(--ink)' }}>{formatAmount(r.total)}</div>
              <div className="text-xs mt-0.5" style={{ color: '#9C9490' }}>{r.line_items.length} items</div>
            </div>
            <ChevronRight size={16} style={{ color: '#C4BDB5' }} />
          </Link>
        ))}
      </div>
    </div>
  );
}
