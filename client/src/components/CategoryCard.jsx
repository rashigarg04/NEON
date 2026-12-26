import { ArrowRight } from 'lucide-react';
import CategoryIcon from './CategoryIcon';

function CategoryCard({ category, isSelected, onSelect }) {
  const subCount = category.subcategories?.length || 0;

  return (
    <button
      type="button"
      onClick={() => onSelect(category)}
      aria-pressed={isSelected}
      className={`group flex h-full cursor-pointer flex-col rounded-2xl border p-5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
        isSelected
          ? 'border-neon-orange bg-orange-50/50 ring-2 ring-neon-orange/25'
          : 'border-neon-border bg-white hover:border-neon-orange/60'
      }`}
    >
      {/* Icon Header */}
      <div className="flex w-full items-start justify-between gap-3">
        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition-colors ${
            isSelected
              ? 'bg-neon-orange text-white'
              : 'bg-neon-muted text-neon-navy group-hover:bg-neon-orange/10 group-hover:text-neon-orange'
          }`}
        >
          {category.image ? (
            <img
              src={category.image}
              alt={category.name}
              className="h-full w-full rounded-xl object-cover"
            />
          ) : (
            <CategoryIcon name={category.icon} className="h-6 w-6" />
          )}
        </div>

        <span className="rounded-full bg-neon-surface px-2.5 py-1 text-[10px] font-semibold text-neon-slate ring-1 ring-neon-border">
          {subCount} subcategories
        </span>
      </div>

      {/* Category Title & Description */}
      <h3 className="mt-4 line-clamp-2 text-sm font-bold leading-snug text-neon-navy group-hover:text-neon-orange-dark">
        {category.name}
      </h3>

      <p className="mt-2 line-clamp-2 flex-1 text-xs leading-relaxed text-neon-slate">
        {category.description}
      </p>

      {/* Action Footer */}
      <div className="mt-4 flex items-center gap-1.5 border-t border-neon-border pt-3 text-xs font-semibold text-neon-navy transition-colors group-hover:text-neon-orange-dark">
        <span>{isSelected ? 'Selected Category' : 'Explore Category'}</span>
        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
      </div>
    </button>
  );
}

export default CategoryCard;
