
// ─── KPI CARDS ────────────────────────────────────────────────────────────────
import { TrendingUp, Users, Star, XCircle, BarChart2 } from 'lucide-react';

const CARDS = [
  { key: 'total',          label: 'Total Applications', icon: Users,      color: 'from-blue-500 to-cyan-500',    suffix: '' },
  { key: 'interviews',     label: 'Interviews',         icon: TrendingUp,  color: 'from-violet-500 to-purple-600', suffix: '' },
  { key: 'offers',         label: 'Offers',             icon: Star,        color: 'from-emerald-500 to-teal-500', suffix: '' },
  { key: 'rejected',       label: 'Rejections',         icon: XCircle,     color: 'from-rose-500 to-pink-500',    suffix: '' },
  { key: 'conversionRate', label: 'Conversion Rate',   icon: BarChart2,   color: 'from-amber-500 to-orange-500', suffix: '%' },
];

export default function KPICards({ kpis }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
      {CARDS.map(({ key, label, icon: Icon, color, suffix }) => (
        <div key={key} className="glass-card p-4 flex flex-col gap-3 animate-slide-up">
          <div className="flex items-start justify-between">
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 leading-tight">{label}</p>
            <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${color} flex items-center justify-center shadow-md shrink-0`}>
              <Icon size={14} className="text-white" />
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white tabular-nums">
            {kpis[key]}{suffix}
          </p>
        </div>
      ))}
    </div>
  );
}
