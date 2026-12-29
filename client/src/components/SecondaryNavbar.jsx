import { useEffect, useRef, useState } from 'react';
import useJumpToSection from '../hooks/useJumpToSection';
import {
  Building2,
  ChevronDown,
  FileText,
  HelpCircle,
  Info,
  LayoutGrid,
  Store,
  Truck,
} from 'lucide-react';
import { PRODUCT_CATEGORIES } from '../data/navigationData';

function SecondaryNavbar({
  onSelectCategory,
  onSelectDiscoveryTab,
  onOpenQuote,
  onOpenAuth,
}) {
  const [openMenu, setOpenMenu] = useState(null);
  const navRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (navRef.current && !navRef.current.contains(event.target)) {
        setOpenMenu(null);
      }
    };
    const handleEscape = (event) => {
      if (event.key === 'Escape') setOpenMenu(null);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);
  const jumpToSection = useJumpToSection();

const scrollToSection = (sectionId) => {
  jumpToSection(sectionId);
  setOpenMenu(null);
};


  return (
    <div
      ref={navRef}
      className="relative z-30 border-b border-neon-border bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
    >
      <div className="mx-auto hidden max-w-7xl items-center justify-between px-6 py-2.5 lg:flex">
        {/* Left Navigation Group */}
        <nav
          aria-label="Primary categories"
          className="flex items-center gap-1"
        >
          {/* All Categories Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setOpenMenu((prev) =>
                  prev === 'categories' ? null : 'categories'
                )
              }
              aria-expanded={openMenu === 'categories'}
              className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold text-neon-navy transition-colors hover:bg-neon-muted hover:text-neon-orange-dark"
            >
              <LayoutGrid className="h-4 w-4 text-neon-orange" />
              <span>All Categories</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${
                  openMenu === 'categories' ? 'rotate-180' : ''
                }`}
              />
            </button>

            {openMenu === 'categories' && (
              <div className="absolute left-0 mt-2 w-[460px] max-w-[calc(100vw-2rem)] rounded-2xl border border-neon-border bg-white p-4 shadow-xl">
                <p className="mb-2.5 px-2 text-[11px] font-semibold uppercase tracking-wider text-neon-slate">
                  Global B2B Trade Categories
                </p>
                <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                  {PRODUCT_CATEGORIES.map((category) => (
                    <button
                      key={category}
                      type="button"
                      onClick={() => {
                        onSelectCategory(category);
                        setOpenMenu(null);
                      }}
                      className="cursor-pointer rounded-lg px-3 py-2 text-left text-xs font-medium text-neon-navy transition-colors hover:bg-orange-50 hover:text-neon-orange-dark"
                    >
                      {category}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              onSelectDiscoveryTab('manufacturers');
              scrollToSection('product-discovery');
            }}
            className="flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-neon-navy transition-colors hover:bg-neon-muted hover:text-neon-orange-dark"
          >
            <Building2 className="h-3.5 w-3.5 text-neon-slate" />
            <span>Verified Manufacturers</span>
          </button>

          <button
            type="button"
            onClick={() => scrollToSection('trade-capabilities')}
            className="flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-neon-navy transition-colors hover:bg-neon-muted hover:text-neon-orange-dark"
          >
            <Truck className="h-3.5 w-3.5 text-neon-slate" />
            <span>Dropshipping</span>
          </button>
        </nav>

        {/* Right Navigation Group */}
        <nav
          aria-label="Business resources"
          className="flex items-center gap-1"
        >
          <button
            type="button"
            onClick={() => scrollToSection('about-neon')}
            className="flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-neon-slate transition-colors hover:bg-neon-muted hover:text-neon-navy"
          >
            <Info className="h-3.5 w-3.5" />
            <span>About NEON</span>
          </button>

          {/* Help Center Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setOpenMenu((prev) => (prev === 'help' ? null : 'help'))
              }
              aria-expanded={openMenu === 'help'}
              className="flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-neon-slate transition-colors hover:bg-neon-muted hover:text-neon-navy"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              <span>Help Center</span>
              <ChevronDown className="h-3 w-3" />
            </button>

            {openMenu === 'help' && (
              <div className="absolute right-0 mt-2 w-56 rounded-xl border border-neon-border bg-white p-2 shadow-xl">
                <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-neon-slate">
                  Trade Support
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onOpenQuote();
                    setOpenMenu(null);
                  }}
                  className="w-full cursor-pointer rounded-lg px-3 py-2 text-left text-xs text-neon-navy transition-colors hover:bg-neon-muted"
                >
                  Submit a Sourcing Inquiry
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('system-status')}
                  className="w-full cursor-pointer rounded-lg px-3 py-2 text-left text-xs text-neon-navy transition-colors hover:bg-neon-muted"
                >
                  Platform API Status
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenQuote}
            className="flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-neon-orange-dark transition-colors hover:bg-orange-50"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>Get Quote</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenAuth('register')}
            className="ml-1 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neon-navy px-3 py-1.5 text-xs font-semibold text-neon-navy transition-colors hover:bg-neon-navy hover:text-white"
          >
            <Store className="h-3.5 w-3.5" />
            <span>Sell on NEON</span>
          </button>
        </nav>
      </div>
    </div>
  );
}

export default SecondaryNavbar;
