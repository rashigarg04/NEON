import { ArrowRight, FileText, Globe2, ShieldCheck, Truck, Wallet } from 'lucide-react';
import ProductSearch from './ProductSearch';
import { t } from '../utils/i18n';

const TRADE_HIGHLIGHTS = [
  { icon: ShieldCheck, label: 'Verified Global Suppliers' },
  { icon: Globe2, label: 'Cross-Border Trade Routes' },
  { icon: Wallet, label: 'Multi-Currency Sourcing' },
  { icon: Truck, label: 'Export & Freight Ready' },
];

const TRADE_HUBS = [
  { name: 'New York', x: 255, y: 185 },
  { name: 'Rotterdam', x: 495, y: 145 },
  { name: 'Dubai', x: 615, y: 225 },
  { name: 'Mumbai', x: 668, y: 245 },
  { name: 'Singapore', x: 752, y: 295 },
  { name: 'Shanghai', x: 792, y: 205 },
  { name: 'Tokyo', x: 845, y: 192 },
];

function HeroSection({
  activeTab,
  onChangeTab,
  searchQuery,
  onChangeSearchQuery,
  selectedCategory,
  onChangeCategory,
  onSearchSubmit,
  onImageSearch,
  onDocumentSearch,
  isSearching,
  uploadProgress,
  onClearAllSearch,
  onOpenQuote,
  langCode = 'en',
}) {
  const handleExploreClick = () => {
    const target = document.getElementById('product-discovery');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <section className="relative overflow-hidden border-b border-neon-border bg-gradient-to-b from-white via-orange-50/40 to-neon-surface">
      {/* Subtle Vector World Map & Trade Connectivity Visual */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <svg
          viewBox="0 0 1000 460"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full opacity-80"
        >
          <defs>
            <pattern
              id="neon-world-dots"
              width="20"
              height="20"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="2" cy="2" r="1.1" fill="#cbd5e1" opacity="0.45" />
            </pattern>
            <linearGradient id="route-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#0f172a" stopOpacity="0.18" />
              <stop offset="50%" stopColor="#f97316" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#0f172a" stopOpacity="0.22" />
            </linearGradient>
          </defs>

          <rect width="1000" height="460" fill="url(#neon-world-dots)" />

          <g fill="#e2e8f0" opacity="0.58">
            <path d="M125 110 C175 88, 250 92, 285 130 C305 152, 295 190, 265 210 C245 224, 215 245, 200 232 C180 215, 145 195, 125 162 Z" />
            <path d="M250 260 C285 256, 322 282, 325 322 C328 360, 298 402, 272 418 C258 395, 245 348, 242 308 Z" />
            <path d="M448 106 C485 95, 535 102, 558 130 C562 152, 540 168, 512 170 C482 172, 452 162, 444 138 Z" />
            <path d="M465 186 C512 178, 560 198, 572 242 C582 282, 558 340, 526 368 C502 350, 480 302, 466 258 C458 228, 455 202, 465 186 Z" />
            <path d="M560 112 C645 86, 770 96, 845 138 C875 160, 868 205, 822 232 C790 250, 745 268, 695 264 C645 260, 596 238, 575 198 C562 172, 548 132, 560 112 Z" />
            <path d="M778 318 C822 310, 862 328, 865 362 C868 388, 835 404, 800 396 C776 388, 765 348, 778 318 Z" />
          </g>

          <g fill="none" stroke="url(#route-grad)" strokeWidth="1.6" strokeDasharray="5 5">
            <path d="M255 185 Q375 95 495 145" />
            <path d="M495 145 Q555 165 615 225" />
            <path d="M615 225 Q642 222 668 245" />
            <path d="M668 245 Q712 292 752 295" />
            <path d="M668 245 Q730 198 792 205" />
            <path d="M752 295 Q798 258 845 192" />
            <path d="M495 145 Q660 68 845 192" />
          </g>

          {TRADE_HUBS.map((hub) => (
            <g key={hub.name}>
              <circle cx={hub.x} cy={hub.y} r="9" fill="#f97316" opacity="0.16" />
              <circle cx={hub.x} cy={hub.y} r="3.6" fill="#f97316" />
              <circle cx={hub.x} cy={hub.y} r="1.5" fill="#0f172a" />
            </g>
          ))}
        </svg>

        <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/75 to-white/35" />
        <div className="absolute inset-0 bg-gradient-to-t from-neon-surface via-transparent to-white/40" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 pb-12 pt-10 sm:px-6 sm:pb-14 sm:pt-14 lg:pt-16">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <span className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-3.5 py-1 text-xs font-semibold text-neon-orange-dark shadow-2xs">
              <Globe2 className="h-3.5 w-3.5" />
              {t(langCode, 'heroBadge')}
            </span>

            <h1 className="mt-4 max-w-3xl text-3xl font-extrabold tracking-tight text-neon-navy sm:text-5xl sm:leading-[1.12]">
              {t(langCode, 'heroTitleLead')}{' '}
              <span className="text-neon-orange">{t(langCode, 'heroTitleAccent')}</span>
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-neon-slate sm:text-base">
              Source industrial machinery, electronics, medical devices, and
              agricultural goods directly from verified international
              manufacturers and exporters with streamlined RFQ workflows.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleExploreClick}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-neon-orange px-6 py-3 text-sm font-semibold text-white shadow-md shadow-orange-500/20 transition-colors hover:bg-neon-orange-dark"
              >
                {t(langCode, 'exploreProducts')}
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onOpenQuote}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-neon-navy/20 bg-white px-6 py-3 text-sm font-semibold text-neon-navy shadow-2xs transition-colors hover:border-neon-navy hover:bg-neon-navy hover:text-white"
              >
                <FileText className="h-4 w-4" />
                {t(langCode, 'requestQuote')}
              </button>
            </div>
          </div>

          <div className="hidden lg:col-span-4 lg:block">
            <div className="rounded-2xl border border-neon-border bg-white/90 p-5 shadow-lg shadow-slate-900/5 backdrop-blur-xs">
              <div className="flex items-center justify-between border-b border-neon-border pb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-neon-navy">
                  Global Trade Network
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Active Corridors
                </span>
              </div>

              <div className="mt-4 space-y-2.5">
                {TRADE_HIGHLIGHTS.map(({ icon: Icon, label }) => (
                  <div
                    key={label}
                    className="flex items-center gap-3 rounded-xl bg-neon-surface px-3.5 py-2.5"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-neon-orange/10 text-neon-orange">
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="text-xs font-semibold text-neon-navy">
                      {label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Discovery Navigation & Smart Search Panel */}
        <div className="mt-9 rounded-2xl border border-neon-border bg-white/95 p-4 shadow-xl shadow-slate-900/5 backdrop-blur-xs sm:p-6">
          <ProductSearch
            activeTab={activeTab}
            onChangeTab={onChangeTab}
            query={searchQuery}
            onChangeQuery={onChangeSearchQuery}
            selectedCategory={selectedCategory}
            onChangeCategory={onChangeCategory}
            onSearchSubmit={onSearchSubmit}
            onImageSearch={onImageSearch}
            onDocumentSearch={onDocumentSearch}
            isSearching={isSearching}
            uploadProgress={uploadProgress}
            onClearAllSearch={onClearAllSearch}
          />
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
