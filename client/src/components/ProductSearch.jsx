import { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Factory,
  FileUp,
  Globe2,
  Package,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import SearchSuggestions from './SearchSuggestions';
import ImageSearchPanel from './ImageSearchPanel';
import DocumentSearchPanel from './DocumentSearchPanel';
import { fetchSuggestionsApi } from '../services/productSearchService';
import {
  DISCOVERY_TABS,
  INITIAL_RECENT_SEARCHES,
  PRODUCT_CATEGORIES,
  SEARCH_SUGGESTIONS,
} from '../data/navigationData';

const STORAGE_KEY = 'neon_recent_searches';

const SEARCH_CATEGORIES = ['All Categories', ...PRODUCT_CATEGORIES];

const TAB_ICONS = {
  ai: Sparkles,
  products: Package,
  manufacturers: Factory,
  worldwide: Globe2,
};

function ProductSearch({
  activeTab,
  onChangeTab,
  query,
  onChangeQuery,
  selectedCategory,
  onChangeCategory,
  onSearchSubmit,
  onImageSearch,
  onDocumentSearch,
  isSearching,
  uploadProgress,
  onClearAllSearch,
}) {
  const [isFocused, setIsFocused] = useState(false);
  const [activeUploadMode, setActiveUploadMode] = useState(null); // 'image' | 'document' | null
  const [dynamicSuggestions, setDynamicSuggestions] = useState(null);
  const [recentSearches, setRecentSearches] = useState(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage read failures
    }
    return INITIAL_RECENT_SEARCHES;
  });

  const wrapperRef = useRef(null);
  const inputRef = useRef(null);

  const currentTab =
    DISCOVERY_TABS.find((tab) => tab.id === activeTab) || DISCOVERY_TABS[1];
  const fallbackSuggestions =
    SEARCH_SUGGESTIONS[activeTab] || SEARCH_SUGGESTIONS.products;
  const suggestions =
    dynamicSuggestions && dynamicSuggestions.length > 0
      ? dynamicSuggestions
      : fallbackSuggestions;

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(recentSearches));
    } catch {
      // Ignore storage write failures
    }
  }, [recentSearches]);

  // Dynamic suggestions from backend API (debounced, with local fallback)
  useEffect(() => {
    if (!isFocused) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const data = await fetchSuggestionsApi({
          q: query,
          category:
            selectedCategory === 'All Categories' ? '' : selectedCategory,
        });
        if (!cancelled && Array.isArray(data?.suggestions)) {
          setDynamicSuggestions(data.suggestions);
        }
      } catch {
        if (!cancelled) setDynamicSuggestions(null);
      }
    }, 180);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, selectedCategory, isFocused]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsFocused(false);
      }
    };
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setIsFocused(false);
        inputRef.current?.blur();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const addRecentSearch = (term) => {
    const cleaned = term.trim();
    if (!cleaned) return;
    setRecentSearches((prev) => {
      const deduped = prev.filter(
        (item) => item.toLowerCase() !== cleaned.toLowerCase()
      );
      return [cleaned, ...deduped].slice(0, 6);
    });
  };

  const executeSearch = (term, categoryOverride) => {
    const finalTerm = (term ?? query).trim();
    const activeCat = categoryOverride ?? selectedCategory;
    const apiCategory = activeCat === 'All Categories' ? '' : activeCat;

    if (!finalTerm && !apiCategory) {
      inputRef.current?.focus();
      return;
    }
    if (finalTerm) {
      onChangeQuery(finalTerm);
      addRecentSearch(finalTerm);
    }
    setActiveUploadMode(null);
    onSearchSubmit({
      query: finalTerm,
      category: apiCategory,
      mode: currentTab,
    });
    setIsFocused(false);
  };

  const handleFormSubmit = (event) => {
    event.preventDefault();
    executeSearch(query);
  };

  const handleClearInput = () => {
    onChangeQuery('');
    inputRef.current?.focus();
  };

  const toggleUploadMode = (mode) => {
    setIsFocused(false);
    setActiveUploadMode((prev) => (prev === mode ? null : mode));
  };

  return (
    <div id="product-discovery" className="scroll-mt-28">
      {/* Discovery Tabs + Image/Document Mode Toggles */}
      <div className="flex flex-col gap-3 border-b border-neon-border pb-3 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="Product discovery mode"
          className="flex flex-wrap items-center gap-1.5 sm:gap-2"
        >
          {DISCOVERY_TABS.map((tab) => {
            const Icon = TAB_ICONS[tab.id];
            const isActive = tab.id === activeTab && !activeUploadMode;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  setActiveUploadMode(null);
                  onChangeTab(tab.id);
                  inputRef.current?.focus();
                }}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all sm:text-sm ${
                  isActive
                    ? 'bg-neon-navy text-white shadow-sm'
                    : 'bg-white/80 text-neon-navy hover:bg-orange-50 hover:text-neon-orange-dark'
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${
                    isActive ? 'text-neon-orange' : 'text-neon-slate'
                  }`}
                />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Upload Search Mode Triggers */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => toggleUploadMode('image')}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              activeUploadMode === 'image'
                ? 'border-neon-orange bg-orange-50 text-neon-orange-dark'
                : 'border-neon-border bg-white text-neon-navy hover:border-neon-orange hover:text-neon-orange-dark'
            }`}
          >
            <Camera className="h-3.5 w-3.5" />
            Image Search
          </button>

          <button
            type="button"
            onClick={() => toggleUploadMode('document')}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              activeUploadMode === 'document'
                ? 'border-neon-orange bg-orange-50 text-neon-orange-dark'
                : 'border-neon-border bg-white text-neon-navy hover:border-neon-orange hover:text-neon-orange-dark'
            }`}
          >
            <FileUp className="h-3.5 w-3.5" />
            Document Search
          </button>
        </div>
      </div>

      {/* Main Text / AI Search Bar */}
      <div ref={wrapperRef} className="relative mt-4">
        <form
          onSubmit={handleFormSubmit}
          className={`flex flex-col gap-2 rounded-2xl border-2 bg-white p-2 shadow-lg shadow-slate-900/5 transition-all md:flex-row md:items-center ${
            isFocused
              ? 'border-neon-orange ring-4 ring-neon-orange/15'
              : 'border-neon-border hover:border-slate-300'
          }`}
        >
          {/* Category Filter */}
          <div className="border-b border-neon-border pb-2 md:w-48 md:border-b-0 md:border-r md:pb-0 md:pr-2">
            <select
              aria-label="Filter by product category"
              value={selectedCategory}
              onChange={(event) => {
                const nextCategory = event.target.value;
                onChangeCategory(nextCategory);
                if (nextCategory !== 'All Categories') {
                  executeSearch(query, nextCategory);
                }
              }}
              className="w-full cursor-pointer rounded-lg bg-neon-surface px-3 py-2 text-xs font-semibold text-neon-navy outline-none"
            >
              {SEARCH_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-1 items-center gap-2.5 px-2 py-1">
            {activeTab === 'ai' ? (
              <Sparkles className="h-5 w-5 shrink-0 text-neon-orange" />
            ) : (
              <Search className="h-5 w-5 shrink-0 text-neon-slate" />
            )}
            <input
              ref={inputRef}
              type="text"
              value={query}
              onFocus={() => setIsFocused(true)}
              onChange={(event) => onChangeQuery(event.target.value)}
              placeholder={currentTab.placeholder}
              aria-label={`Search in ${currentTab.label}`}
              className="w-full bg-transparent text-sm text-neon-navy placeholder:text-slate-400 focus:outline-none sm:text-[15px]"
            />
            {query && (
              <button
                type="button"
                onClick={handleClearInput}
                aria-label="Clear search input"
                className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-neon-slate transition-colors hover:bg-neon-muted hover:text-neon-navy"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {(query || selectedCategory !== 'All Categories') && (
              <button
                type="button"
                onClick={onClearAllSearch}
                className="cursor-pointer rounded-xl border border-neon-border px-3 py-2.5 text-xs font-semibold text-neon-slate transition-colors hover:bg-neon-muted hover:text-neon-navy md:hidden lg:inline-flex"
              >
                Clear
              </button>
            )}
            <button
              type="submit"
              disabled={isSearching}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-neon-orange px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-neon-orange-dark disabled:opacity-60 md:min-w-[144px] md:flex-none"
            >
              <Search className="h-4 w-4" />
              <span>{currentTab.buttonLabel}</span>
            </button>
          </div>
        </form>

        {isFocused && (
          <SearchSuggestions
            query={query}
            suggestions={suggestions}
            recentSearches={recentSearches}
            onSelect={(term) => executeSearch(term)}
            onRemoveRecent={(term) =>
              setRecentSearches((prev) => prev.filter((item) => item !== term))
            }
            onClearRecent={() => setRecentSearches([])}
          />
        )}
      </div>

      {/* Inline Upload Panels */}
      {activeUploadMode === 'image' && (
        <div className="mt-4">
          <ImageSearchPanel
            onSubmitImage={onImageSearch}
            isLoading={isSearching}
          />
        </div>
      )}

      {activeUploadMode === 'document' && (
        <div className="mt-4">
          <DocumentSearchPanel
            onSubmitDocument={onDocumentSearch}
            isLoading={isSearching}
            uploadProgress={uploadProgress}
          />
        </div>
      )}

      {/* Helper text & Quick-Pick Suggestions */}
      <div className="mt-3.5 flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-neon-slate">
            Popular:
          </span>
          {fallbackSuggestions.slice(0, 5).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => executeSearch(item)}
              className="cursor-pointer rounded-full border border-neon-border bg-white px-3 py-1 text-xs font-medium text-neon-navy transition-colors hover:border-neon-orange hover:bg-orange-50 hover:text-neon-orange-dark"
            >
              {item}
            </button>
          ))}
        </div>
        <p className="text-[11px] text-neon-slate">{currentTab.helper}</p>
      </div>
    </div>
  );
}

export default ProductSearch;
