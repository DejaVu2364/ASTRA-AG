export default function Loading() {
    return (
        <div className="space-y-8 animate-pulse">
            {/* Header skeleton */}
            <div>
                <div className="h-4 w-24 bg-bg-elevated rounded mb-2" />
                <div className="h-10 w-64 bg-bg-elevated rounded" />
            </div>

            {/* KPI grid skeleton */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="glass-card p-6 h-32">
                        <div className="h-10 w-10 bg-bg-elevated rounded-xl mb-4" />
                        <div className="h-3 w-20 bg-bg-elevated rounded mb-2" />
                        <div className="h-6 w-16 bg-bg-elevated rounded" />
                    </div>
                ))}
            </div>

            {/* Chart skeletons */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="glass-card p-6 h-80">
                    <div className="h-4 w-32 bg-bg-elevated rounded mb-4" />
                    <div className="h-60 bg-bg-elevated rounded-xl" />
                </div>
                <div className="glass-card p-6 h-80">
                    <div className="h-4 w-32 bg-bg-elevated rounded mb-4" />
                    <div className="h-60 bg-bg-elevated rounded-xl" />
                </div>
            </div>
        </div>
    );
}
