import { ArrowRight } from 'lucide-react';

function ProductSectionHeader({
  eyebrow,
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  badgeText,
}) {
  return (
    <div className="flex flex-col gap-3 border-b border-neon-border pb-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-neon-orange-dark">
            {Icon && <Icon className="h-3.5 w-3.5" />}
            {eyebrow}
          </span>
          {badgeText && (
            <span className="rounded-full bg-neon-muted px-2.5 py-0.5 text-[10px] font-semibold text-neon-slate">
              {badgeText}
            </span>
          )}
        </div>
        <h2 className="mt-1.5 text-xl font-extrabold tracking-tight text-neon-navy sm:text-2xl">
          {title}
        </h2>
        <p className="mt-1 text-xs text-neon-slate sm:text-sm">{description}</p>
      </div>

      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 self-start rounded-lg border border-neon-border bg-white px-4 py-2 text-xs font-semibold text-neon-navy transition-colors hover:border-neon-orange hover:text-neon-orange-dark sm:self-auto"
        >
          <span>{actionLabel}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}

export default ProductSectionHeader;
