import { Lightbulb, TrendingUp, AlertTriangle, Zap, Info } from 'lucide-react';

const TYPE_CONFIG = {
  win:     { card: 'bg-emerald-500/8 border-emerald-500/25 dark:bg-emerald-500/10', badge: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400', icon: TrendingUp, label: 'Win',      metric: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10' },
  warning: { card: 'bg-amber-500/8  border-amber-500/25  dark:bg-amber-500/10',    badge: 'bg-amber-500/15  text-amber-600  dark:text-amber-400',   icon: AlertTriangle, label: 'Watch Out', metric: 'text-amber-600  dark:text-amber-400  bg-amber-500/10'  },
  action:  { card: 'bg-blue-500/8   border-blue-500/25   dark:bg-blue-500/10',     badge: 'bg-blue-500/15   text-blue-600   dark:text-blue-400',    icon: Zap,           label: 'Action',    metric: 'text-blue-600   dark:text-blue-400   bg-blue-500/10'   },
  info:    { card: 'bg-purple-500/8 border-purple-500/25 dark:bg-purple-500/10',   badge: 'bg-purple-500/15 text-purple-600 dark:text-purple-400',  icon: Info,          label: 'Info',      metric: 'text-purple-600 dark:text-purple-400 bg-purple-500/10' },
};

function InsightCard({ insight }) {
  const cfg = TYPE_CONFIG[insight.type] || TYPE_CONFIG.info;
  const TypeIcon = cfg.icon;
  return (
    <div className={'flex flex-col gap-2.5 p-4 rounded-2xl border backdrop-blur-sm ' + cfg.card}>
      <div className="flex items-start gap-2.5">
        <span className="text-xl shrink-0 leading-none mt-0.5">{insight.icon}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className={'flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide ' + cfg.badge}>
              <TypeIcon size={10} /> {cfg.label}
            </span>
            {insight.metric && (
              <span className={'px-2 py-0.5 rounded-md text-[11px] font-bold tabular-nums ' + cfg.metric}>
                {insight.metric}
              </span>
            )}
          </div>
          <p className="text-sm font-semibold text-gray-800 dark:text-gray-100 leading-tight">{insight.title}</p>
        </div>
      </div>
      <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed pl-0.5">{insight.text}</p>
      {insight.action && (
        <div className="flex items-start gap-2 pt-1 border-t border-black/5 dark:border-white/5">
          <Zap size={11} className="shrink-0 mt-0.5 text-gray-400" />
          <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-relaxed italic">{insight.action}</p>
        </div>
      )}
    </div>
  );
}

const GROUP_META = {
  win:     { label: 'Wins',      order: 0 },
  warning: { label: 'Watch Out', order: 1 },
  action:  { label: 'Actions',   order: 2 },
  info:    { label: 'Context',   order: 3 },
};

export default function SmartInsights({ insights }) {
  if (!insights?.length) return null;
  const grouped = {};
  insights.forEach(ins => {
    const t = ins.type || 'info';
    (grouped[t] = grouped[t] || []).push(ins);
  });
  const sortedGroups = Object.entries(grouped)
    .sort(([a], [b]) => (GROUP_META[a]?.order ?? 99) - (GROUP_META[b]?.order ?? 99));

  return (
    <div className="glass-card p-5">
      <div className="flex items-center gap-2 mb-5">
        <Lightbulb size={16} className="text-yellow-400" />
        <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-200">Smart Insights</h2>
        <span className="ml-auto text-xs text-gray-400">{insights.length} insight{insights.length !== 1 ? 's' : ''}</span>
      </div>
      <div className="space-y-5">
        {sortedGroups.map(([type, items]) => (
          <div key={type}>
            <p className="text-[11px] font-bold uppercase tracking-widest text-gray-400 mb-3">
              {type === 'win' ? '🏆 ' : type === 'warning' ? '⚠️ ' : type === 'action' ? '🎯 ' : 'ℹ️ '}
              {GROUP_META[type]?.label || type}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {items.map((ins, i) => <InsightCard key={i} insight={ins} />)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
