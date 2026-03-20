export function LoadingSkeleton() {
  return (
    <div className="space-y-3 animate-fade-in">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="rounded-2xl overflow-hidden border border-[var(--color-warm-100)] bg-white"
          style={{ animationDelay: `${i * 100}ms` }}
        >
          <div className="h-32 skeleton" />
          <div className="p-3 space-y-2">
            <div className="h-4 w-3/4 skeleton" />
            <div className="h-3 w-1/2 skeleton" />
            <div className="h-3 w-2/3 skeleton" />
          </div>
        </div>
      ))}
    </div>
  );
}
