import { useEffect, useState } from 'react';
import { ArrowLeft, LayoutGrid, Loader2, X } from 'lucide-react';
import CategoryCard from './CategoryCard';
import CategoryIcon from './CategoryIcon';
import { fetchCategoriesApi } from '../services/categoryService';
import { MANDATORY_CATEGORIES } from '../data/categoriesData';

function CategorySection({
  activeCategory,
  activeSubcategory,
  matchingCount,
  isSearching,
  onSelectCategory,
  onSelectSubcategory,
  onClearCategory,
}) {
  const [categories, setCategories] = useState(MANDATORY_CATEGORIES);
  const [dataSource, setDataSource] = useState('reference_data');
  const [loadingCategories, setLoadingCategories] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function loadCategories() {
      try {
        const res = await fetchCategoriesApi();
        if (
          !cancelled &&
          Array.isArray(res?.categories) &&
          res.categories.length > 0
        ) {
          setCategories(res.categories);
          setDataSource(res.dataSource || 'reference_data');
        }
      } catch {
        // Keep local MANDATORY_CATEGORIES fallback when backend is unavailable
      } finally {
        if (!cancelled) setLoadingCategories(false);
      }
    }
    loadCategories();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section
      id="product-categories"
      className="scroll-mt-28 space-y-6 rounded-2xl border border-neon-border bg-white p-5 shadow-2xs sm:p-8"
    >
      {/* Section Header */}
      <div className="flex flex-col gap-3 border-b border-neon-border pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-neon-orange-dark">
            <LayoutGrid className="h-3.5 w-3.5" />
            Global Sourcing Directory
          </span>
          <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-neon-navy">
            Explore Products by Category
          </h2>
          <p className="mt-1 text-sm text-neon-slate">
            Discover a wide range of products from trusted global sourcing
            categories.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-neon-muted px-3 py-1 text-xs font-semibold text-neon-navy">
            {categories.length} Categories
          </span>
          {dataSource === 'mongodb' && (
            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
              MongoDB Synced
            </span>
          )}
          {loadingCategories && (
            <Loader2 className="h-4 w-4 animate-spin text-neon-orange" />
          )}
        </div>
      </div>

      {/* Selected Category & Subcategory Panel */}
      {activeCategory && (
        <div className="rounded-2xl border border-orange-200 bg-orange-50/50 p-5">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div className="flex items-start gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-neon-navy text-neon-orange">
                <CategoryIcon name={activeCategory.icon} className="h-6 w-6" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-bold text-neon-navy sm:text-lg">
                    {activeCategory.name}
                  </h3>
                  {typeof matchingCount === 'number' && !isSearching && (
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-neon-navy ring-1 ring-neon-border">
                      {matchingCount} matching{' '}
                      {matchingCount === 1 ? 'item' : 'items'}
                    </span>
                  )}
                </div>
                <p className="mt-1 max-w-2xl text-xs leading-relaxed text-neon-slate">
                  {activeCategory.description}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClearCategory}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-neon-border bg-white px-3.5 py-2 text-xs font-semibold text-neon-navy transition-colors hover:bg-neon-muted"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              All Categories
            </button>
          </div>

          {/* Subcategory Filter Pills */}
          <div className="mt-4 border-t border-orange-200/70 pt-4">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-neon-slate">
              Subcategories
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onSelectSubcategory(null)}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  !activeSubcategory
                    ? 'bg-neon-navy text-white'
                    : 'bg-white text-neon-navy ring-1 ring-neon-border hover:border-neon-orange hover:text-neon-orange-dark'
                }`}
              >
                All in Category
              </button>

              {(activeCategory.subcategories || []).map((sub) => {
                const isSubSelected = activeSubcategory?.slug === sub.slug;
                return (
                  <button
                    key={sub.slug}
                    type="button"
                    onClick={() => onSelectSubcategory(sub)}
                    className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      isSubSelected
                        ? 'bg-neon-orange text-white'
                        : 'bg-white text-neon-navy ring-1 ring-neon-border hover:bg-orange-100 hover:text-neon-orange-dark'
                    }`}
                  >
                    {sub.name}
                  </button>
                );
              })}

              {activeSubcategory && (
                <button
                  type="button"
                  onClick={() => onSelectSubcategory(null)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-medium text-neon-slate hover:text-neon-orange-dark"
                >
                  <X className="h-3.5 w-3.5" />
                  Clear subcategory
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 16 Mandatory Categories Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {categories.map((category) => (
          <CategoryCard
            key={category.slug}
            category={category}
            isSelected={activeCategory?.slug === category.slug}
            onSelect={onSelectCategory}
          />
        ))}
      </div>
    </section>
  );
}

export default CategorySection;
