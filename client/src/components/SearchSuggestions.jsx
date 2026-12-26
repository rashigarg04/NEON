import { Clock, Search, Trash2, TrendingUp } from 'lucide-react';

function SearchSuggestions({
  query,
  suggestions,
  recentSearches,
  onSelect,
  onRemoveRecent,
  onClearRecent,
}) {
  const normalized = query.trim().toLowerCase();
  const filteredSuggestions = normalized
    ? suggestions.filter((item) => item.toLowerCase().includes(normalized))
    : suggestions;

  const hasRecent = recentSearches.length > 0 && !normalized;
  const hasSuggestions = filteredSuggestions.length > 0;

  if (!hasRecent && !hasSuggestions) {
    return (
      <div className="absolute left-0 right-0 top-full z-30 mt-2 rounded-2xl border border-neon-border bg-white p-4 text-left shadow-xl">
        <p className="flex items-center gap-2 text-xs text-neon-slate">
          <Search className="h-3.5 w-3.5 text-neon-orange" />
          Press Enter or click Search to look up{' '}
          <span className="font-semibold text-neon-navy">&ldquo;{query}&rdquo;</span>
        </p>
      </div>
    );
  }

  return (
    <div
      role="listbox"
      aria-label="Search suggestions"
      className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-neon-border bg-white py-2 text-left shadow-xl"
    >
      {hasRecent && (
        <div className="border-b border-neon-border px-3 pb-2">
          <div className="flex items-center justify-between px-2 py-1.5">
            <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-neon-slate">
              <Clock className="h-3.5 w-3.5" />
              Recent Searches
            </span>
            <button
              type="button"
              onClick={onClearRecent}
              className="flex cursor-pointer items-center gap-1 text-[11px] font-medium text-neon-slate transition-colors hover:text-neon-orange-dark"
            >
              <Trash2 className="h-3 w-3" />
              Clear all
            </button>
          </div>
          <div className="space-y-0.5">
            {recentSearches.map((item) => (
              <div
                key={item}
                className="flex items-center justify-between rounded-lg px-2 py-1.5 transition-colors hover:bg-neon-muted"
              >
                <button
                  type="button"
                  onClick={() => onSelect(item)}
                  className="flex flex-1 cursor-pointer items-center gap-2.5 text-left text-xs font-medium text-neon-navy"
                >
                  <Clock className="h-3.5 w-3.5 text-slate-400" />
                  <span>{item}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onRemoveRecent(item)}
                  aria-label={`Remove ${item} from recent searches`}
                  className="cursor-pointer rounded px-1.5 py-0.5 text-[10px] text-neon-slate hover:bg-white hover:text-neon-orange-dark"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {hasSuggestions && (
        <div className="px-3 pt-2">
          <p className="flex items-center gap-1.5 px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-neon-slate">
            <TrendingUp className="h-3.5 w-3.5 text-neon-orange" />
            {normalized ? 'Matching Suggestions' : 'Popular Trade Searches'}
          </p>
          <div className="space-y-0.5">
            {filteredSuggestions.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => onSelect(item)}
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2 py-2 text-left text-xs text-neon-navy transition-colors hover:bg-orange-50 hover:text-neon-orange-dark"
              >
                <Search className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                <span>{item}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default SearchSuggestions;
