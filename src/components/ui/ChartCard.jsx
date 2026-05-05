export default function ChartCard({ icon, title, subtitle, action, children, empty, emptyMessage = 'No data yet' }) {
  return (
    <div className="glass-card p-5 flex flex-col">
      <div className="flex items-start justify-between mb-5">
        <div className="flex items-center gap-2">
          {icon && <span className="text-base">{icon}</span>}
          <div>
            <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-200 leading-tight">{title}</h2>
            {subtitle && <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>}
          </div>
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      {empty ? (
        <div className="flex-1 flex items-center justify-center py-10">
          <p className="text-sm text-gray-400">{emptyMessage}</p>
        </div>
      ) : children}
    </div>
  );
}
