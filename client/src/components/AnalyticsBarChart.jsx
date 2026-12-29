function AnalyticsBarChart({ title, items = [], emptyText = 'No data in this period.' }) {
  const max = Math.max(...items.map((item) => item.count || 0), 1);

  return (
    <section className="rounded-2xl border border-neon-border bg-white p-5 shadow-2xs">
      <h2 className="text-sm font-bold text-neon-navy">{title}</h2>

      {items.length === 0 ? (
        <p className="mt-4 text-xs text-neon-slate">{emptyText}</p>
      ) : (
        <div className="mt-4 space-y-3">
          {items.map((item) => {
            const count = item.count || 0;
            const widthPct = count > 0 ? Math.max((count / max) * 100, 6) : 0;
            return (
              <div key={item.label} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="truncate font-medium text-neon-navy">
                    {item.label}
                  </span>
                  <span className="shrink-0 font-bold text-neon-slate">
                    {item.views != null
                      ? `${item.views} views · ${item.enquiries} enquiries`
                      : count}
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-neon-muted">
                  <div
                    className="h-full rounded-full bg-neon-orange transition-all duration-300"
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default AnalyticsBarChart;
