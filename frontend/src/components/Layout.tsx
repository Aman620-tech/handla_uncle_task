import { Link, useLocation } from 'react-router-dom';
import { Receipt, Upload } from 'lucide-react';

export default function Layout({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--paper)' }}>
      <header className="border-b" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--receipt-bg)' }}>
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-8 h-8 rounded flex items-center justify-center" style={{ backgroundColor: 'var(--ink)' }}>
              <Receipt size={16} color="white" />
            </div>
            <span className="font-display text-xl" style={{ color: 'var(--ink)' }}>Receipt Parser</span>
          </Link>
          <nav className="flex items-center gap-1">
            <Link
              to="/"
              className="flex items-center gap-2 px-4 py-2 rounded text-sm font-medium transition-colors"
              style={{
                backgroundColor: pathname === '/' ? 'var(--amber-light)' : 'transparent',
                color: pathname === '/' ? 'var(--amber)' : 'var(--ink)',
              }}
            >
              <Upload size={14} />
              Upload
            </Link>
            <Link
              to="/receipts"
              className="flex items-center gap-2 px-4 py-2 rounded text-sm font-medium transition-colors"
              style={{
                backgroundColor: pathname.startsWith('/receipts') ? 'var(--amber-light)' : 'transparent',
                color: pathname.startsWith('/receipts') ? 'var(--amber)' : 'var(--ink)',
              }}
            >
              <Receipt size={14} />
              Saved
            </Link>
          </nav>
        </div>
      </header>
      <main className="max-w-4xl mx-auto px-6 py-10">
        {children}
      </main>
    </div>
  );
}
