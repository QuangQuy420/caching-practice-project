export default function AnalyticsLoading() {
  return (
    <div className="min-h-screen">
      <div className="sticky top-0 z-50 glass border-b border-white/10 h-16" />
      <div className="max-w-5xl mx-auto px-6 py-10 space-y-8">
        {/* Header skeleton */}
        <div className="flex items-start gap-4">
          <div className="w-5 h-5 bg-white/5 rounded mt-1 animate-pulse" />
          <div className="space-y-2 flex-1">
            <div className="h-7 w-32 bg-white/5 rounded animate-pulse" />
            <div className="h-4 w-64 bg-white/5 rounded animate-pulse" />
          </div>
        </div>

        {/* Stat cards skeleton */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="glass rounded-xl p-5 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/5 animate-pulse" />
                <div className="h-4 w-20 bg-white/5 rounded animate-pulse" />
              </div>
              <div className="h-8 w-16 bg-white/5 rounded animate-pulse" />
            </div>
          ))}
        </div>

        {/* Chart skeleton */}
        <div className="glass rounded-2xl p-6">
          <div className="h-6 w-32 bg-white/5 rounded animate-pulse mb-6" />
          <div className="h-48 bg-white/5 rounded animate-pulse" />
        </div>

        {/* Table skeleton */}
        <div className="glass rounded-2xl p-6">
          <div className="h-6 w-40 bg-white/5 rounded animate-pulse mb-6" />
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center gap-4 p-3">
                <div className="w-8 h-8 rounded-lg bg-white/5 animate-pulse" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-24 bg-white/5 rounded animate-pulse" />
                  <div className="h-3 w-48 bg-white/5 rounded animate-pulse" />
                </div>
                <div className="h-4 w-12 bg-white/5 rounded animate-pulse" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
