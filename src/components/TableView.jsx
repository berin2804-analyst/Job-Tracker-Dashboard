
// ─── TABLE VIEW ───────────────────────────────────────────────────────────────
import { useState, useMemo } from 'react';
import { ChevronUp, ChevronDown, ExternalLink, Search } from 'lucide-react';
import { getDeadlineStatus } from '../utils/analytics';
import { format, parseISO, isValid } from 'date-fns';

const STATUS_COLORS = {
  Applied:              'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
  OA:                   'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/40 dark:text-cyan-300',
  'HR Screen':          'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300',
  'Technical Interview':'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300',
  'Final Round':        'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300',
  Interview:            'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300',
  Offer:                'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  Rejected:             'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300',
};

const DEADLINE_ROW = {
  critical: 'border-l-4 border-red-500 bg-red-50/30 dark:bg-red-900/10',
  warning:  'border-l-4 border-yellow-400 bg-yellow-50/30 dark:bg-yellow-900/10',
  expired:  'border-l-4 border-gray-400 opacity-60',
  ok:       '',
};

function SortIcon({ field, sortField, sortDir }) {
  if (sortField !== field) return <ChevronUp size={12} className="opacity-20" />;
  return sortDir === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />;
}

function fmtDate(d) {
  try { const p = parseISO(d); return isValid(p) ? format(p, 'dd MMM yy') : d; }
  catch { return d; }
}

export default function TableView({ data, mode, searchQuery }) {
  const [sortField, setSortField] = useState('application_date');
  const [sortDir, setSortDir] = useState('desc');
  const [filters, setFilters] = useState({ status: '', country: '', source: '' });
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 10;

  const setFilter = (k, v) => { setFilters(f => ({ ...f, [k]: v })); setPage(1); };
  const toggleSort = (f) => {
    if (sortField === f) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortField(f); setSortDir('asc'); }
  };

  const statuses = [...new Set(data.map(d => d.status))].filter(Boolean);
  const countries = [...new Set(data.map(d => d.location_country))].filter(Boolean);
  const sources = [...new Set(data.map(d => d.job_source))].filter(Boolean);

  const filtered = useMemo(() => {
    let rows = [...data];
    if (filters.status) rows = rows.filter(r => r.status === filters.status);
    if (filters.country) rows = rows.filter(r => r.location_country === filters.country);
    if (filters.source) rows = rows.filter(r => r.job_source === filters.source);
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      rows = rows.filter(r =>
        r.company_name?.toLowerCase().includes(q) ||
        r.role?.toLowerCase().includes(q) ||
        r.notes?.toLowerCase().includes(q)
      );
    }
    rows.sort((a, b) => {
      const av = a[sortField] ?? '';
      const bv = b[sortField] ?? '';
      return sortDir === 'asc' ? String(av).localeCompare(String(bv)) : String(bv).localeCompare(String(av));
    });
    return rows;
  }, [data, filters, sortField, sortDir, searchQuery]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const ftCols = [
    { key: 'company_name', label: 'Company' },
    { key: 'role',         label: 'Role' },
    { key: 'company_tier', label: 'Tier' },
    { key: 'location_country', label: 'Country' },
    { key: 'status',       label: 'Status' },
    { key: 'application_date', label: 'Applied' },
    { key: 'deadline',     label: 'Deadline' },
    { key: 'job_source',   label: 'Source' },
    { key: 'referral',     label: 'Referral' },
    { key: 'job_link',     label: '' },
  ];
  const ptCols = [
    { key: 'company_name', label: 'Company' },
    { key: 'role',         label: 'Role' },
    { key: 'job_type',     label: 'Type' },
    { key: 'location_country', label: 'Country' },
    { key: 'hourly_wage',  label: 'Wage/hr' },
    { key: 'shift_type',   label: 'Shift' },
    { key: 'status',       label: 'Status' },
    { key: 'application_date', label: 'Applied' },
    { key: 'deadline',     label: 'Deadline' },
    { key: 'job_link',     label: '' },
  ];
  const cols = mode === 'fulltime' ? ftCols : ptCols;

  return (
    <div className="glass-card p-5">
      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Filter:</span>
        {[
          { label: 'Status',  key: 'status',  opts: statuses },
          { label: 'Country', key: 'country', opts: countries },
          { label: 'Source',  key: 'source',  opts: sources },
        ].map(({ label, key, opts }) => (
          <select
            key={key}
            value={filters[key]}
            onChange={e => setFilter(key, e.target.value)}
            className="glass-input text-xs py-1.5 px-3 min-w-[110px]"
          >
            <option value="">All {label}s</option>
            {opts.map(o => <option key={o} value={o}>{o}</option>)}
          </select>
        ))}
        <span className="ml-auto text-xs text-gray-400">{filtered.length} result{filtered.length !== 1 ? 's' : ''}</span>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-black/5 dark:border-white/5">
              {cols.map(({ key, label }) => label ? (
                <th
                  key={key}
                  onClick={() => toggleSort(key)}
                  className="px-3 py-2.5 text-left text-gray-500 dark:text-gray-400 font-semibold cursor-pointer select-none whitespace-nowrap hover:text-gray-700 dark:hover:text-gray-200"
                >
                  <span className="flex items-center gap-1">
                    {label} <SortIcon field={key} sortField={sortField} sortDir={sortDir} />
                  </span>
                </th>
              ) : <th key={key} className="px-3 py-2.5 w-8" />)}
            </tr>
          </thead>
          <tbody>
            {paged.map((row) => {
              const dlStatus = getDeadlineStatus(row.deadline);
              return (
                <tr key={row.id} className={`border-b border-black/5 dark:border-white/5 hover:bg-black/[0.03] dark:hover:bg-white/[0.03] transition-colors ${DEADLINE_ROW[dlStatus] || ''}`}>
                  {cols.map(({ key }) => (
                    <td key={key} className="px-3 py-2.5 text-gray-700 dark:text-gray-300 whitespace-nowrap">
                      {key === 'status' ? (
                        <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${STATUS_COLORS[row[key]] || 'bg-gray-100 text-gray-600'}`}>
                          {row[key]}
                        </span>
                      ) : key === 'job_link' ? (
                        row[key] ? (
                          <a href={row[key]} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:text-blue-400" onClick={e => e.stopPropagation()}>
                            <ExternalLink size={13} />
                          </a>
                        ) : null
                      ) : key === 'application_date' || key === 'deadline' ? (
                        <span className={dlStatus === 'critical' && key === 'deadline' ? 'text-red-500 font-bold' : dlStatus === 'warning' && key === 'deadline' ? 'text-yellow-500 font-semibold' : ''}>
                          {row[key] ? fmtDate(row[key]) : '—'}
                        </span>
                      ) : key === 'referral' ? (
                        row[key] === 'Yes' ? <span className="text-emerald-500 font-bold">✓</span> : <span className="text-gray-300">—</span>
                      ) : (
                        <span className="max-w-[180px] block truncate" title={row[key]}>{row[key] || '—'}</span>
                      )}
                    </td>
                  ))}
                </tr>
              );
            })}
            {paged.length === 0 && (
              <tr><td colSpan={cols.length} className="text-center py-10 text-gray-400">No results found</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="text-xs px-3 py-1.5 rounded-lg glass-input disabled:opacity-40"
          >← Prev</button>
          <span className="text-xs text-gray-400">Page {page} of {totalPages}</span>
          <button
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="text-xs px-3 py-1.5 rounded-lg glass-input disabled:opacity-40"
          >Next →</button>
        </div>
      )}
    </div>
  );
}
