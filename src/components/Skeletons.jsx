/**
 * Skeleton shimmer cards used as loading placeholders.
 * Uses the `.skeleton` utility class defined in index.css.
 */

export function JobCardSkeleton() {
  return (
    <div className="glass p-5 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row gap-4 items-start sm:items-center">
      {/* Logo */}
      <div className="skeleton w-12 h-12 shrink-0" />
      {/* Text lines */}
      <div className="flex-1 flex flex-col gap-2 min-w-0">
        <div className="skeleton h-4 w-40" />
        <div className="skeleton h-3 w-24" />
      </div>
      {/* Meta */}
      <div className="hidden md:flex gap-3">
        <div className="skeleton h-3 w-20" />
        <div className="skeleton h-3 w-16" />
      </div>
      {/* Badge */}
      <div className="skeleton h-6 w-20 rounded-full shrink-0" />
    </div>
  );
}

export function StatCardSkeleton() {
  return (
    <div className="glass p-6 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
      <div className="flex flex-col gap-2">
        <div className="skeleton h-3 w-20" />
        <div className="skeleton h-8 w-12" />
      </div>
      <div className="skeleton w-14 h-14 rounded-full" />
    </div>
  );
}

export function ChartSkeleton() {
  return (
    <div className="glass p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
      <div className="skeleton h-5 w-40 mb-6" />
      <div className="min-h-[300px] flex items-end gap-3 px-4">
        {[60, 90, 45, 75, 55, 80, 40].map((h, i) => (
          <div
            key={i}
            className="skeleton flex-1 rounded-t-lg"
            style={{ height: `${h * 2.5}px` }}
          />
        ))}
      </div>
    </div>
  );
}

export function FormSkeleton() {
  return (
    <div className="glass p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="flex flex-col gap-1.5">
            <div className="skeleton h-3 w-24" />
            <div className="skeleton h-10 w-full" />
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-1.5">
        <div className="skeleton h-3 w-16" />
        <div className="skeleton h-20 w-full" />
      </div>
      <div className="flex justify-end pt-4 border-t border-slate-200 dark:border-slate-700">
        <div className="skeleton h-10 w-32" />
      </div>
    </div>
  );
}
