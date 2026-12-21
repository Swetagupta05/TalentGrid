export function LoadingSkeleton({ rows = 3 }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: rows }).map((_, index) => (
        <div
          key={index}
          className="tg-card animate-pulse p-6"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2.5 flex-1">
              <div className="h-5 w-2/5 rounded-lg bg-warm-100" />
              <div className="h-4 w-1/4 rounded-lg bg-warm-100" />
            </div>
            <div className="h-6 w-20 rounded-full bg-warm-100" />
          </div>
          <div className="mt-4 space-y-2">
            <div className="h-3.5 w-full rounded bg-warm-100" />
            <div className="h-3.5 w-4/5 rounded bg-warm-100" />
          </div>
        </div>
      ))}
    </div>
  );
}
