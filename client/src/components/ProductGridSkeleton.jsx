function ProductGridSkeleton({ count = 4, columnsClass = 'sm:grid-cols-2 lg:grid-cols-4' }) {
  return (
    <div
      role="status"
      aria-label="Loading products"
      className={`grid grid-cols-1 gap-5 ${columnsClass}`}
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="flex h-full flex-col overflow-hidden rounded-2xl border border-neon-border bg-white p-4"
        >
          <div className="h-36 w-full animate-pulse rounded-xl bg-neon-muted" />
          <div className="mt-4 h-3 w-1/3 animate-pulse rounded bg-neon-muted" />
          <div className="mt-2 h-4 w-4/5 animate-pulse rounded bg-slate-200" />
          <div className="mt-2 h-3 w-full animate-pulse rounded bg-neon-muted" />
          <div className="mt-1.5 h-3 w-2/3 animate-pulse rounded bg-neon-muted" />
          <div className="mt-4 h-12 w-full animate-pulse rounded-xl bg-neon-surface" />
          <div className="mt-4 flex gap-2">
            <div className="h-8 flex-1 animate-pulse rounded-lg bg-neon-muted" />
            <div className="h-8 flex-1 animate-pulse rounded-lg bg-slate-200" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default ProductGridSkeleton;
