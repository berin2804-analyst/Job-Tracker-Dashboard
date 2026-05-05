export function Skeleton({ className = '' }) {
  return <div className={'animate-pulse bg-gray-200 dark:bg-gray-700 rounded-xl ' + className} />;
}
export function KPISkeleton() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
      {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-24" />)}
    </div>
  );
}
export function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <KPISkeleton />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Skeleton className="h-72" />
        <Skeleton className="h-72" />
      </div>
      <Skeleton className="h-56" />
      <Skeleton className="h-96" />
    </div>
  );
}
