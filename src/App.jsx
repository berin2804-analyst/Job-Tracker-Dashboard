import { useState, useMemo, useEffect } from 'react';
import { useJobData } from './hooks/useJobData';
import {
  computeKPIs, computeFunnelWithDropoff, computeTimeSeries,
  conversionByCountry, conversionBySource, conversionByTier,
  conversionByJobType, computeInsights,
} from './utils/analytics';
import { exportToCSV } from './utils/exportCSV';

import { DashboardSkeleton } from './components/ui/Skeleton';
import Section               from './components/ui/Section';
import ErrorBanner           from './components/ui/ErrorBanner';

import Header           from './components/Header';
import KPICards         from './components/KPICards';
import FunnelChart      from './components/FunnelChart';
import TimeSeriesChart  from './components/TimeSeriesChart';
import SuccessAnalytics from './components/SuccessAnalytics';
import TableView        from './components/TableView';
import CalendarView     from './components/CalendarView';
import AlertSystem      from './components/AlertSystem';
import SmartInsights    from './components/SmartInsights';
import QuickAddForm     from './components/QuickAddForm';

export default function App() {
  const [mode,        setMode]        = useState('fulltime');
  const [theme,       setTheme]       = useState('dark');
  const [showAdd,     setShowAdd]     = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const {
    data, loading, isRefreshing,
    error, lastUpdated, usingMock,
    refetch, addLocalItem,
  } = useJobData(mode);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const kpis       = useMemo(() => computeKPIs(data, mode),              [data, mode]);
  const funnel     = useMemo(() => computeFunnelWithDropoff(data, mode), [data, mode]);
  const timeSeries = useMemo(() => computeTimeSeries(data),              [data]);
  const byCountry  = useMemo(() => conversionByCountry(data),            [data]);
  const bySource   = useMemo(() => conversionBySource(data),             [data]);
  const byTier     = useMemo(() => conversionByTier(data),               [data]);
  const byJobType  = useMemo(() => conversionByJobType(data),            [data]);
  const insights   = useMemo(() => computeInsights(data, mode),          [data, mode]);

  const handleExport  = () => exportToCSV(data, `${mode}-jobs`);
  const toggleTheme   = () => setTheme(t => t === 'dark' ? 'light' : 'dark');
  const handleSetMode = (m) => { setMode(m); setSearchQuery(''); };

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <div className="bg-blob w-96 h-96 bg-blue-400   dark:bg-blue-600   top-[-8rem]   left-[-4rem]" />
      <div className="bg-blob w-80 h-80 bg-purple-400 dark:bg-purple-700 top-[10rem]   right-[-4rem]" />
      <div className="bg-blob w-72 h-72 bg-cyan-300   dark:bg-cyan-800   bottom-[5rem] left-[30%]" />

      <div className="relative z-10 max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Header
          mode={mode}           setMode={handleSetMode}
          theme={theme}         toggleTheme={toggleTheme}
          lastUpdated={lastUpdated}
          usingMock={usingMock} error={error}
          isRefreshing={isRefreshing}
          onRefresh={refetch}
          onExport={handleExport}
          onAdd={() => setShowAdd(true)}
          searchQuery={searchQuery} setSearchQuery={setSearchQuery}
        />

        <ErrorBanner error={error} usingMock={usingMock} onRetry={refetch} />

        {loading ? (
          <DashboardSkeleton />
        ) : (
          <div className="space-y-6 animate-fade-in">
            <AlertSystem data={data} />

            <Section title="Overview">
              <KPICards kpis={kpis} />
            </Section>

            <Section title="Pipeline">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <FunnelChart funnelData={funnel} />
                <TimeSeriesChart timeSeries={timeSeries} />
              </div>
            </Section>

            <Section title="Conversion Analysis">
              <SuccessAnalytics
                byCountry={byCountry} bySource={bySource}
                byTier={byTier}       byJobType={byJobType}
                mode={mode}
              />
            </Section>

            <Section title="Smart Insights">
              <SmartInsights insights={insights} />
            </Section>

            <Section title="All Applications">
              <TableView data={data} mode={mode} searchQuery={searchQuery} />
            </Section>

            <Section title="Deadline Calendar">
              <CalendarView data={data} />
            </Section>

            <p className="text-center text-xs text-gray-400 pb-4">
              Job Tracker · auto-refreshes every 30 s ·{' '}
              {usingMock
                ? <span className="text-amber-500">demo data</span>
                : <span className="text-emerald-500">live data</span>}
            </p>
          </div>
        )}
      </div>

      {showAdd && (
        <QuickAddForm mode={mode} onAdd={addLocalItem} onClose={() => setShowAdd(false)} />
      )}
    </div>
  );
}
