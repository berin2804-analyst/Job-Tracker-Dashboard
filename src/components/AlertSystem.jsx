
// ─── ALERT SYSTEM ─────────────────────────────────────────────────────────────
import { AlertTriangle, Clock } from 'lucide-react';
import { parseISO, isValid, differenceInDays, format } from 'date-fns';

export default function AlertSystem({ data }) {
  const alerts = data
    .filter(d => d.deadline)
    .map(d => {
      try {
        const dl = parseISO(d.deadline);
        if (!isValid(dl)) return null;
        const days = differenceInDays(dl, new Date());
        return { ...d, daysLeft: days };
      } catch { return null; }
    })
    .filter(Boolean)
    .filter(d => d.daysLeft >= 0 && d.daysLeft <= 7)
    .sort((a, b) => a.daysLeft - b.daysLeft);

  if (!alerts.length) return null;

  return (
    <div className="mb-6 space-y-2 animate-fade-in">
      {alerts.map(d => {
        const isCritical = d.daysLeft <= 3;
        return (
          <div
            key={d.id}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium backdrop-blur-md border ${
              isCritical
                ? 'bg-red-500/10 border-red-500/30 text-red-600 dark:text-red-400'
                : 'bg-yellow-500/10 border-yellow-500/30 text-yellow-700 dark:text-yellow-400'
            }`}
          >
            {isCritical ? <AlertTriangle size={15} /> : <Clock size={15} />}
            <span>
              <strong>{d.company_name}</strong> ({d.role}) — deadline in{' '}
              <strong>{d.daysLeft === 0 ? 'today' : `${d.daysLeft} day${d.daysLeft !== 1 ? 's' : ''}`}</strong>
              {d.deadline && ` (${format(parseISO(d.deadline), 'dd MMM')})`}
            </span>
            {d.job_link && (
              <a href={d.job_link} target="_blank" rel="noopener noreferrer"
                className="ml-auto text-xs underline opacity-70 hover:opacity-100 shrink-0">
                View →
              </a>
            )}
          </div>
        );
      })}
    </div>
  );
}
