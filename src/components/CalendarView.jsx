
// ─── CALENDAR VIEW ────────────────────────────────────────────────────────────
import { useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, parseISO, isValid, differenceInDays, startOfWeek, endOfWeek } from 'date-fns';

export default function CalendarView({ data }) {
  const [current, setCurrent] = useState(new Date());

  const monthStart = startOfMonth(current);
  const monthEnd   = endOfMonth(current);
  const calStart   = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calEnd     = endOfWeek(monthEnd,   { weekStartsOn: 1 });
  const days       = eachDayOfInterval({ start: calStart, end: calEnd });

  // Map date string -> events
  const events = {};
  data.forEach(d => {
    if (d.deadline) {
      try {
        const dt = parseISO(d.deadline);
        if (isValid(dt)) {
          const key = format(dt, 'yyyy-MM-dd');
          (events[key] = events[key] || []).push({ type: 'deadline', label: d.company_name, status: d.status });
        }
      } catch {}
    }
  });

  const today = new Date();

  return (
    <div className="glass-card p-5">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <CalendarDays size={16} className="text-amber-400" />
          <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-200">Deadlines Calendar</h2>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setCurrent(d => new Date(d.getFullYear(), d.getMonth() - 1))} className="btn-icon !w-7 !h-7">
            <ChevronLeft size={13} />
          </button>
          <span className="text-xs font-semibold text-gray-600 dark:text-gray-300 w-28 text-center">
            {format(current, 'MMMM yyyy')}
          </span>
          <button onClick={() => setCurrent(d => new Date(d.getFullYear(), d.getMonth() + 1))} className="btn-icon !w-7 !h-7">
            <ChevronRight size={13} />
          </button>
        </div>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 mb-1">
        {['Mo','Tu','We','Th','Fr','Sa','Su'].map(d => (
          <div key={d} className="text-center text-[10px] font-semibold text-gray-400 pb-1">{d}</div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-px">
        {days.map(day => {
          const key = format(day, 'yyyy-MM-dd');
          const dayEvents = events[key] || [];
          const isToday = isSameDay(day, today);
          const inMonth = isSameMonth(day, current);
          const daysUntil = differenceInDays(day, today);

          let dotColor = 'bg-blue-400';
          if (daysUntil < 0) dotColor = 'bg-gray-400';
          else if (daysUntil <= 3) dotColor = 'bg-red-500';
          else if (daysUntil <= 7) dotColor = 'bg-yellow-400';

          return (
            <div
              key={key}
              className={`relative min-h-[52px] p-1 rounded-lg text-center transition-colors ${
                !inMonth ? 'opacity-30' : ''
              } ${isToday ? 'bg-blue-500/20 ring-1 ring-blue-400/50' : 'hover:bg-black/5 dark:hover:bg-white/5'}`}
            >
              <span className={`text-[11px] font-semibold ${isToday ? 'text-blue-500' : 'text-gray-600 dark:text-gray-400'}`}>
                {format(day, 'd')}
              </span>
              <div className="mt-0.5 space-y-0.5">
                {dayEvents.slice(0, 2).map((ev, i) => (
                  <div key={i} className="flex items-center gap-1 justify-center" title={`${ev.label} – ${ev.type}`}>
                    <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotColor}`} />
                    <span className="text-[9px] leading-none text-gray-600 dark:text-gray-400 truncate max-w-[40px]">{ev.label}</span>
                  </div>
                ))}
                {dayEvents.length > 2 && (
                  <span className="text-[9px] text-gray-400">+{dayEvents.length - 2}</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 mt-4 pt-3 border-t border-black/5 dark:border-white/5">
        {[
          { color: 'bg-red-500', label: '≤3 days' },
          { color: 'bg-yellow-400', label: '≤7 days' },
          { color: 'bg-blue-400', label: 'Later' },
        ].map(({ color, label }) => (
          <div key={label} className="flex items-center gap-1.5 text-xs text-gray-400">
            <div className={`w-2 h-2 rounded-full ${color}`} /> {label}
          </div>
        ))}
      </div>
    </div>
  );
}
