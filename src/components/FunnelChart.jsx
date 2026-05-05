import ChartCard from './ui/ChartCard';

const STAGE_COLORS = ['#6366f1','#7c3aed','#9333ea','#c026d3','#db2777','#e11d48'];

export default function FunnelChart({ funnelData }) {
  const top = funnelData[0]?.count || 1;

  return (
    <ChartCard icon="📉" title="Application Funnel" subtitle="Drop-off at each stage" empty={funnelData.length === 0}>
      <div className="space-y-3">
        {funnelData.map((item, idx) => {
          const barWidth = top > 0 ? Math.max((item.count / top) * 100, item.count > 0 ? 4 : 0) : 0;
          const color    = STAGE_COLORS[idx % STAGE_COLORS.length];

          return (
            <div key={item.stage}>
              <div className="flex items-center justify-between mb-1 gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-xs font-medium text-gray-600 dark:text-gray-300 truncate">{item.stage}</span>
                  {item.isBottleneck && (
                    <span className="shrink-0 px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-rose-500/15 text-rose-500 border border-rose-500/30">
                      bottleneck
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  {idx > 0 && item.dropoffCount > 0 && (
                    <span className={'text-[11px] font-semibold tabular-nums ' + (item.isBottleneck ? 'text-rose-500' : 'text-rose-400/80')}>
                      {'▼' + item.dropoffPct + '%'}
                    </span>
                  )}
                  <span className="text-[11px] text-gray-400 tabular-nums w-9 text-right">{item.retentionPct}%</span>
                  <span className="text-xs font-bold text-gray-800 dark:text-white tabular-nums w-5 text-right">{item.count}</span>
                </div>
              </div>

              <div className="h-5 rounded-lg bg-black/5 dark:bg-white/5 overflow-hidden">
                <div
                  className="h-full rounded-lg transition-all duration-700 ease-out"
                  style={{
                    width: barWidth + '%',
                    backgroundColor: color + (item.isBottleneck ? 'ff' : 'bb'),
                    boxShadow: item.isBottleneck ? '0 0 8px ' + color + '66' : undefined,
                  }}
                />
              </div>

              {idx < funnelData.length - 1 && item.dropoffCount > 0 && (
                <p className="text-[10px] text-gray-400 mt-1">{item.dropoffCount} lost after this stage</p>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-4 mt-4 pt-3 border-t border-black/5 dark:border-white/5 text-[11px] text-gray-400">
        <span>▼% = drop from previous stage</span>
        <span className="ml-auto">right % = retained from top</span>
      </div>
    </ChartCard>
  );
}
