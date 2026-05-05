import { AlertTriangle, WifiOff, Settings, FileX, RefreshCw } from 'lucide-react';

const ICONS  = { network: WifiOff, config: Settings, empty: FileX, parse: FileX, http: AlertTriangle };
const TITLES = { network: 'Connection Failed', config: 'Sheet Not Configured', empty: 'Sheet is Empty', parse: 'Data Format Error', http: 'Server Error' };

export default function ErrorBanner({ error, onRetry, usingMock }) {
  if (!error && !usingMock) return null;

  if (!error && usingMock) {
    return (
      <div className="mb-4 flex items-center gap-3 px-4 py-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-700 dark:text-amber-400 text-xs font-medium">
        <Settings size={14} className="shrink-0" />
        <span>
          <strong>Demo mode</strong> — showing sample data. Add your{' '}
          <code className="font-mono bg-amber-500/15 px-1 rounded">SHEET_ID</code>{' '}
          in <code className="font-mono bg-amber-500/15 px-1 rounded">src/config/dataSource.js</code> to go live.
        </span>
      </div>
    );
  }

  const type  = error?.errorType || 'http';
  const Icon  = ICONS[type]  || AlertTriangle;
  const title = TITLES[type] || 'Something went wrong';

  return (
    <div className="mb-4 flex items-start gap-3 px-4 py-3.5 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-700 dark:text-rose-400 text-xs">
      <Icon size={15} className="shrink-0 mt-0.5" />
      <div className="flex-1 min-w-0">
        <p className="font-semibold mb-0.5">{title}</p>
        <p className="opacity-80 leading-relaxed">{error?.message || String(error)}</p>
        {usingMock && <p className="mt-1 opacity-70">Showing sample data in the meantime.</p>}
      </div>
      {onRetry && (
        <button onClick={onRetry} className="shrink-0 flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 transition-colors font-semibold">
          <RefreshCw size={12} /> Retry
        </button>
      )}
    </div>
  );
}
