function ProductSpecifications({ specs = [], compact = false }) {
  if (!Array.isArray(specs) || specs.length === 0) return null;

  const visibleSpecs = compact ? specs.slice(0, 2) : specs;

  return (
    <dl
      className={`grid gap-x-3 gap-y-1.5 rounded-xl bg-neon-surface px-3 py-2 text-[11px] ${
        compact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
      }`}
    >
      {visibleSpecs.map((spec, idx) => (
        <div
          key={`${spec.label}-${idx}`}
          className="flex items-center justify-between gap-2"
        >
          <dt className="truncate text-neon-slate">{spec.label}</dt>
          <dd className="shrink-0 font-semibold text-neon-navy">{spec.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export default ProductSpecifications;
