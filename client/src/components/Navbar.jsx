import { useState } from 'react';
import {
  Building2,
  FileText,
  Info,
  LayoutGrid,
  MapPin,
  Store,
  Truck,
  User,
} from 'lucide-react';
import UtilityBar from './UtilityBar';
import SecondaryNavbar from './SecondaryNavbar';
import useJumpToSection from '../hooks/useJumpToSection';
import {
  CURRENCIES,
  DELIVERY_LOCATIONS,
  LANGUAGES,
  PRODUCT_CATEGORIES,
} from '../data/navigationData';

function Navbar({
  onSelectCategory,
  onSelectDiscoveryTab,
  onOpenQuote,
  onOpenAuth,
  selectedLanguage: controlledLanguage,
  onSelectLanguage: onControlledSelectLanguage,
  selectedCurrency: controlledCurrency,
  onSelectCurrency: onControlledSelectCurrency,
}) {
  const [selectedLocation, setSelectedLocation] = useState(
    DELIVERY_LOCATIONS[0]
  );
  const [localLanguage, setLocalLanguage] = useState(LANGUAGES[0]);
  const [localCurrency, setLocalCurrency] = useState(CURRENCIES[0]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const jumpToSection = useJumpToSection();

  const selectedLanguage = controlledLanguage || localLanguage;
  const setSelectedLanguage = onControlledSelectLanguage || setLocalLanguage;
  const selectedCurrency = controlledCurrency || localCurrency;
  const setSelectedCurrency = onControlledSelectCurrency || setLocalCurrency;

const handleMobileJump = (sectionId) => {
  setMobileMenuOpen(false);
  jumpToSection(sectionId);
};

  return (
    <header className="sticky top-0 z-40">
      <UtilityBar
        selectedLocation={selectedLocation}
        onSelectLocation={setSelectedLocation}
        selectedLanguage={selectedLanguage}
        onSelectLanguage={setSelectedLanguage}
        selectedCurrency={selectedCurrency}
        onSelectCurrency={setSelectedCurrency}
        onOpenAuth={onOpenAuth}
        mobileMenuOpen={mobileMenuOpen}
        onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
      />

      <SecondaryNavbar
        onSelectCategory={onSelectCategory}
        onSelectDiscoveryTab={onSelectDiscoveryTab}
        onOpenQuote={onOpenQuote}
        onOpenAuth={onOpenAuth}
      />

      {/* Mobile & Tablet Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="border-b border-neon-border bg-white px-4 py-4 shadow-lg lg:hidden">
          <div className="mx-auto max-w-2xl space-y-4">
            <div className="flex flex-wrap items-center gap-2 border-b border-neon-border pb-3">
              <div className="flex items-center gap-1.5 rounded-lg bg-neon-muted px-2.5 py-1.5 text-xs text-neon-navy">
                <MapPin className="h-3.5 w-3.5 text-neon-orange" />
                <select
                  aria-label="Delivery location"
                  value={selectedLocation.code}
                  onChange={(e) => {
                    const found = DELIVERY_LOCATIONS.find(
                      (item) => item.code === e.target.value
                    );
                    if (found) setSelectedLocation(found);
                  }}
                  className="bg-transparent text-xs font-medium outline-none"
                >
                  {DELIVERY_LOCATIONS.map((loc) => (
                    <option key={loc.code} value={loc.code}>
                      {loc.label}
                    </option>
                  ))}
                </select>
              </div>

              <select
                aria-label="Language"
                value={selectedLanguage.code}
                onChange={(e) => {
                  const found = LANGUAGES.find(
                    (item) => item.code === e.target.value
                  );
                  if (found) setSelectedLanguage(found);
                }}
                className="rounded-lg bg-neon-muted px-2.5 py-1.5 text-xs font-medium text-neon-navy outline-none"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.label}
                  </option>
                ))}
              </select>

              <select
                aria-label="Currency"
                value={selectedCurrency.code}
                onChange={(e) => {
                  const found = CURRENCIES.find(
                    (item) => item.code === e.target.value
                  );
                  if (found) setSelectedCurrency(found);
                }}
                className="rounded-lg bg-neon-muted px-2.5 py-1.5 text-xs font-medium text-neon-navy outline-none"
              >
                {CURRENCIES.map((curr) => (
                  <option key={curr.code} value={curr.code}>
                    {curr.code} ({curr.symbol})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => {
                  onSelectDiscoveryTab('manufacturers');
                  handleMobileJump('product-discovery');
                }}
                className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-neon-navy hover:bg-neon-muted"
              >
                <Building2 className="h-4 w-4 text-neon-orange" />
                Verified Manufacturers
              </button>
              <button
                type="button"
                onClick={() => handleMobileJump('trade-capabilities')}
                className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-neon-navy hover:bg-neon-muted"
              >
                <Truck className="h-4 w-4 text-neon-orange" />
                Dropshipping
              </button>
              <button
                type="button"
                onClick={() => handleMobileJump('about-neon')}
                className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-neon-navy hover:bg-neon-muted"
              >
                <Info className="h-4 w-4 text-neon-orange" />
                About NEON
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenQuote();
                }}
                className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-semibold text-neon-orange-dark hover:bg-orange-50"
              >
                <FileText className="h-4 w-4" />
                Get Quote
              </button>
            </div>

            <div className="border-t border-neon-border pt-3">
              <p className="mb-2 flex items-center gap-1.5 px-1 text-[11px] font-semibold uppercase tracking-wider text-neon-slate">
                <LayoutGrid className="h-3.5 w-3.5" />
                Popular Categories
              </p>
              <div className="flex flex-wrap gap-1.5">
                {PRODUCT_CATEGORIES.slice(0, 6).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onSelectCategory(cat);
                    }}
                    className="cursor-pointer rounded-full border border-neon-border bg-neon-surface px-3 py-1 text-xs font-medium text-neon-navy hover:border-neon-orange hover:text-neon-orange-dark"
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2 border-t border-neon-border pt-3 sm:flex-row">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAuth('signin');
                }}
                className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-neon-border py-2 text-xs font-semibold text-neon-navy"
              >
                <User className="h-4 w-4" />
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAuth('register');
                }}
                className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-neon-navy py-2 text-xs font-semibold text-white"
              >
                <Store className="h-4 w-4" />
                Create Account / Sell
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
