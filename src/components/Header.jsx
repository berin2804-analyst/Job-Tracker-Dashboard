import { RefreshCw, Sun, Moon, Briefcase, Clock, Download, Plus, Search } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

function relativeTime(date) {
  if (!date) return null;
  try {
    const diff = Date.now() - date.getTime();
    if (diff < 10000) return 'just now';
    return formatDistanceToNow(date, { addSuffix: true });
  } catch { return null; }
}

function StatusDot({ usingMock, error }) {
  if (error)     return <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse-slow" title="Error" />;
  if (usingMock) return <span className="w-2 h-2 rounded-full bg-amber-400" title="Demo mode" />;
  return           <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse-slow" title="Live data" />;
}

export default function Header({
  mode, setMode, theme, toggleTheme,
  lastUpdated, usingMock, error, isRefreshing, onRefresh,
  onExport, onAdd, searchQuery, setSearchQuery,
}) {
  const timeLabel = relativeTime(lastUpdated);

  return (
    <header className="glass-card sticky top-0 z-50 px-6 py-4 mb-6 flex flex-wrap items-center gap-4">
      <div className="flex items-center gap-3 mr-auto">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg">
          <Briefcase size={18} className="text-white" />
        </div>
        <div>
          <h1 className="text-base font-bold leading-none text-gray-900 dark:text-white">Job Tracker</h1>
          <div className="flex items-center gap-1.5 mt-0.5">
            <StatusDot usingMock={usingMock} error={error} />
            <p className="text-xs text-gray-400">
              {isRefreshing ? 'Refreshing...' : timeLabel ? 'Updated ' + timeLabel : usingMock ? 'Demo data' : 'Loading...'}
            </p>
          </div>
        </div>
      </div>

      <div className="relative">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          placeholder="Search applications..."
          className="glass-input pl-8 pr-4 py-2 text-sm w-52"
        />
      </div>

      <div className="flex items-center bg-black/10 dark:bg-white/10 rounded-xl p-1 gap-1">
        {[
          { id: 'fulltime', icon: Briefcase, label: 'Full-Time' },
          { id: 'parttime', icon: Clock,     label: 'Part-Time' },
        ].map(({ id, icon: Icon, label }) => (
          <button
            key={id} onClick={() => setMode(id)}
            className={'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ' + (
              mode === id
                ? 'bg-white dark:bg-white/20 text-blue-600 dark:text-white shadow'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-white'
            )}
          >
            <Icon size={13} /> {label}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <button onClick={onAdd}    title="Add entry"  className="btn-icon bg-blue-600 text-white hover:bg-blue-700"><Plus size={15} /></button>
        <button onClick={onExport} title="Export CSV" className="btn-icon"><Download size={15} /></button>
        <button onClick={onRefresh} title="Refresh" disabled={isRefreshing} className="btn-icon disabled:opacity-50">
          <RefreshCw size={15} className={isRefreshing ? 'animate-spin' : ''} />
        </button>
        <button onClick={toggleTheme} title="Toggle theme" className="btn-icon">
          {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
        </button>
      </div>
    </header>
  );
}
