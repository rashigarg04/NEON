import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  ChevronDown,
  Coins,
  Globe2,
  Languages,
  MapPin,
  Menu,
  ShoppingCart,
  User,
  X,
} from 'lucide-react';
import {
  CURRENCIES,
  DELIVERY_LOCATIONS,
  LANGUAGES,
} from '../data/navigationData';

function UtilityBar({
  selectedLocation,
  onSelectLocation,
  selectedLanguage,
  onSelectLanguage,
  selectedCurrency,
  onSelectCurrency,
  onOpenAuth,
  mobileMenuOpen,
  onToggleMobileMenu,
}) {
  const [openMenu, setOpenMenu] = useState(null);
  const barRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (barRef.current && !barRef.current.contains(event.target)) {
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

  const toggleMenu = (name) => {
    setOpenMenu((prev) => (prev === name ? null : name));
  };

  return (
    <div
      ref={barRef}
      className="relative z-40 bg-gradient-to-r from-neon-orange-dark via-neon-orange to-orange-500 text-white"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        {/* Left: Brand Identity & Delivery Location */}
        <div className="flex items-center gap-4 lg:gap-6">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-neon-navy text-neon-orange shadow-sm">
              <Globe2 className="h-5 w-5" />
            </div>
            <div className="leading-none">
              <span className="block text-lg font-extrabold tracking-tight text-white">
                NEON
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-widest text-orange-100">
                Global Trade
              </span>
            </div>
          </Link>

          {/* Delivery Location Selector (Desktop/Tablet) */}
          <div className="relative hidden md:block">
            <button
              type="button"
              onClick={() => toggleMenu('location')}
              aria-expanded={openMenu === 'location'}
              className="flex cursor-pointer items-center gap-2 rounded-lg bg-white/10 px-3 py-1.5 text-left transition-colors hover:bg-white/20"
            >
              <MapPin className="h-4 w-4 shrink-0 text-orange-100" />
              <div className="leading-tight">
                <span className="block text-[10px] font-medium text-orange-100">
                  Deliver to
                </span>
                <span className="flex items-center gap-1 text-xs font-semibold text-white">
                  {selectedLocation.label}
                  <ChevronDown className="h-3.5 w-3.5" />
                </span>
              </div>
            </button>

            {openMenu === 'location' && (
              <div className="absolute left-0 mt-2 w-64 rounded-xl border border-neon-border bg-white p-1.5 text-neon-navy shadow-xl">
                <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-neon-slate">
                  Select Delivery Destination
                </p>
                <div className="max-h-64 overflow-y-auto">
                  {DELIVERY_LOCATIONS.map((loc) => {
                    const active = loc.code === selectedLocation.code;
                    return (
                      <button
                        key={loc.code}
                        type="button"
                        onClick={() => {
                          onSelectLocation(loc);
                          setOpenMenu(null);
                        }}
                        className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition-colors ${
                          active
                            ? 'bg-orange-50 font-semibold text-neon-orange-dark'
                            : 'hover:bg-neon-muted'
                        }`}
                      >
                        <span>
                          <span className="block">{loc.label}</span>
                          <span className="block text-[10px] font-normal text-neon-slate">
                            {loc.hub}
                          </span>
                        </span>
                        {active && <Check className="h-3.5 w-3.5 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Language, Currency, Cart, Auth */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Country / Language Selector */}
          <div className="relative hidden lg:block">
            <button
              type="button"
              onClick={() => toggleMenu('language')}
              aria-expanded={openMenu === 'language'}
              className="flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/15"
            >
              <Languages className="h-4 w-4 text-orange-100" />
              <span>{selectedLanguage.label}</span>
              <ChevronDown className="h-3.5 w-3.5" />
            </button>

            {openMenu === 'language' && (
              <div className="absolute right-0 mt-2 w-48 rounded-xl border border-neon-border bg-white p-1.5 text-neon-navy shadow-xl">
                <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-neon-slate">
                  Language
                </p>
                {LANGUAGES.map((lang) => {
                  const active = lang.code === selectedLanguage.code;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => {
                        onSelectLanguage(lang);
                        setOpenMenu(null);
                      }}
                      className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition-colors ${
                        active
                          ? 'bg-orange-50 font-semibold text-neon-orange-dark'
                          : 'hover:bg-neon-muted'
                      }`}
                    >
                      <span>{lang.label}</span>
                      {active && <Check className="h-3.5 w-3.5" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Currency Selector */}
          <div className="relative hidden sm:block">
            <button
              type="button"
              onClick={() => toggleMenu('currency')}
              aria-expanded={openMenu === 'currency'}
              className="flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/15"
            >
              <Coins className="h-4 w-4 text-orange-100" />
              <span>
                {selectedCurrency.code} ({selectedCurrency.symbol})
              </span>
              <ChevronDown className="h-3.5 w-3.5" />
            </button>

            {openMenu === 'currency' && (
              <div className="absolute right-0 mt-2 w-48 rounded-xl border border-neon-border bg-white p-1.5 text-neon-navy shadow-xl">
                <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-neon-slate">
                  Currency
                </p>
                {CURRENCIES.map((curr) => {
                  const active = curr.code === selectedCurrency.code;
                  return (
                    <button
                      key={curr.code}
                      type="button"
                      onClick={() => {
                        onSelectCurrency(curr);
                        setOpenMenu(null);
                      }}
                      className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition-colors ${
                        active
                          ? 'bg-orange-50 font-semibold text-neon-orange-dark'
                          : 'hover:bg-neon-muted'
                      }`}
                    >
                      <span>
                        {curr.code} — {curr.label}
                      </span>
                      {active && <Check className="h-3.5 w-3.5" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <span className="hidden h-5 w-px bg-white/25 sm:block" />

          {/* Cart Popover */}
          <div className="relative">
            <button
              type="button"
              onClick={() => toggleMenu('cart')}
              aria-label="Shopping cart"
              className="relative flex cursor-pointer items-center justify-center rounded-lg p-2 text-white transition-colors hover:bg-white/15"
            >
              <ShoppingCart className="h-5 w-5" />
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-neon-navy px-1 text-[10px] font-bold text-white">
                0
              </span>
            </button>

            {openMenu === 'cart' && (
              <div className="absolute right-0 mt-2 w-64 rounded-xl border border-neon-border bg-white p-4 text-neon-navy shadow-xl">
                <p className="text-sm font-semibold">Sourcing Cart</p>
                <p className="mt-1.5 text-xs leading-relaxed text-neon-slate">
                  Your bulk order cart is empty. Product cart actions will be
                  connected in the catalog phase.
                </p>
              </div>
            )}
          </div>

          {/* Auth Actions (Desktop/Tablet) */}
          <button
            type="button"
            onClick={() => onOpenAuth('signin')}
            className="hidden cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/15 sm:inline-flex"
          >
            <User className="h-4 w-4" />
            <span>Sign In</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenAuth('register')}
            className="hidden cursor-pointer items-center rounded-lg bg-neon-navy px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-neon-navy-light sm:inline-flex"
          >
            Create Account
          </button>

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={onToggleMobileMenu}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            className="inline-flex cursor-pointer items-center justify-center rounded-lg p-2 text-white transition-colors hover:bg-white/15 lg:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default UtilityBar;
