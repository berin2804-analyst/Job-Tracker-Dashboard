
// ─── SUCCESS ANALYTICS ────────────────────────────────────────────────────────
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { BarChart2 } from 'lucide-react';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass-card !p-3 text-xs shadow-xl">
        <p className="font-semibold text-gray-700 dark:text-gray-200 mb-2">{label}</p>
        {payload.map(p => (
          <p key={p.name} style={{ color: p.color }} className="font-medium">
            {p.name}: {p.value}%
          </p>
        ))}
      </div>
    );
  }
  return null;
};

function MiniBarChart({ data, title, dataKeys, colors }) {
  if (!data.length) return null;
  const sliced = data.slice(0, 6);
  return (
    <div>
      <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-3 uppercase tracking-wider">{title}</p>
      <ResponsiveContainer width="100%" height={170}>
        <BarChart data={sliced} margin={{ top: 0, right: 4, left: -28, bottom: 0 }} barCategoryGap="25%">
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(156,163,175,0.15)" vertical={false} />
          <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} unit="%" domain={[0, 100]} />
          <Tooltip content={<CustomTooltip />} />
          {dataKeys.map((key, i) => (
            <Bar key={key} dataKey={key} name={key === 'interviewRate' ? 'Interview Rate' : 'Offer Rate'} fill={colors[i]} radius={[4, 4, 0, 0]} maxBarSize={32} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default function SuccessAnalytics({ byCountry, bySource, byTier, byJobType, mode }) {
  return (
    <div className="glass-card p-5">
      <div className="flex items-center gap-2 mb-5">
        <BarChart2 size={16} className="text-emerald-400" />
        <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-200">Success Analytics</h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <MiniBarChart
          data={byCountry}
          title="By Country"
          dataKeys={['interviewRate', 'offerRate']}
          colors={['#6366f1', '#10b981']}
        />
        <MiniBarChart
          data={bySource}
          title="By Source"
          dataKeys={['interviewRate', 'offerRate']}
          colors={['#8b5cf6', '#f59e0b']}
        />
        {mode === 'fulltime' ? (
          <MiniBarChart
            data={byTier}
            title="By Company Tier"
            dataKeys={['interviewRate', 'offerRate']}
            colors={['#ec4899', '#14b8a6']}
          />
        ) : (
          <MiniBarChart
            data={byJobType}
            title="By Job Type"
            dataKeys={['interviewRate', 'offerRate']}
            colors={['#ec4899', '#14b8a6']}
          />
        )}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 mt-4 pt-4 border-t border-black/5 dark:border-white/5">
        <div className="flex items-center gap-1.5 text-xs text-gray-500">
          <div className="w-3 h-3 rounded bg-indigo-500" /> Interview Rate
        </div>
        <div className="flex items-center gap-1.5 text-xs text-gray-500">
          <div className="w-3 h-3 rounded bg-emerald-500" /> Offer Rate
        </div>
      </div>
    </div>
  );
}
