import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Building2, Globe2, ShieldCheck, Truck } from 'lucide-react';
import HeroSection from '../components/HeroSection';
import SearchResultsSection from '../components/SearchResultsSection';
import CategorySection from '../components/CategorySection';
import FeaturedProducts from '../components/FeaturedProducts';
import PopularProducts from '../components/PopularProducts';
import TrendingProducts from '../components/TrendingProducts';
import NewArrivals from '../components/NewArrivals';
import RecommendedProducts from '../components/RecommendedProducts';
import VerifiedSuppliers from '../components/VerifiedSuppliers';
import GlobalSourcing from '../components/GlobalSourcing';
import ExportProducts from '../components/ExportProducts';
import ImportProducts from '../components/ImportProducts';
import IndustrialProducts from '../components/IndustrialProducts';
import AgricultureProducts from '../components/AgricultureProducts';
import ElectronicsProducts from '../components/ElectronicsProducts';
import AutomotiveProducts from '../components/AutomotiveProducts';
import MedicalProducts from '../components/MedicalProducts';
import ConsumerProducts from '../components/ConsumerProducts';
import ProductDetailModal from '../components/ProductDetailModal';
import SupplierProfile from '../components/SupplierProfile';
import SourcingEnquiryForm from '../components/SourcingEnquiryForm';
import StatusCard from '../components/StatusCard';
import BuyerDiscoveryLists from '../components/BuyerDiscoveryLists';
import TradeInfoAndTrustSections from '../components/TradeInfoAndTrustSections';
import useBuyerLists from '../hooks/useBuyerLists';
import { useHealthCheck } from '../hooks/useHealthCheck';
import {
  aiSearchApi,
  documentSearchApi,
  imageSearchApi,
  searchProductsApi,
} from '../services/productSearchService';
import { fetchProductByIdApi } from '../services/productShowcaseService';
import { fetchSupplierByIdApi } from '../services/marketplaceService';

const INITIAL_RESULTS_STATE = {
  hasSearched: false,
  loading: false,
  error: null,
  modeLabel: '',
  queryLabel: '',
  results: [],
  dataSource: '',
  notice: null,
  limitation: null,
  aiUsed: undefined,
  extracted: null,
  extractedKeywords: [],
  extractedTextPreview: '',
  detectedCategory: null,
};

const PLATFORM_PILLARS = [
  {
    icon: Building2,
    title: 'Direct Manufacturer Access',
    description:
      'Connect directly with audited OEM and ODM factories across key global industrial corridors.',
  },
  {
    icon: Truck,
    title: 'Cross-Border & Dropshipping',
    description:
      'Streamlined export documentation, freight coordination, and flexible wholesale fulfillment workflows.',
  },
  {
    icon: ShieldCheck,
    title: 'Structured RFQ Process',
    description:
      'Compare specifications, Incoterms, and multi-currency quotations within a single corporate workspace.',
  },
];

function HomePage() {
  const {
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    openQuote,
    openAuth,
    user,
    selectedLanguage,
    selectedCurrency,
    ratesData,
  } = useOutletContext();
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [activeCategoryObj, setActiveCategoryObj] = useState(null);
  const [activeSubcategory, setActiveSubcategory] = useState(null);
  const [searchState, setSearchState] = useState(INITIAL_RESULTS_STATE);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [recommendationContext, setRecommendationContext] = useState(null);
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [enquiryModal, setEnquiryModal] = useState({
    isOpen: false,
    enquiryType: 'sourcing',
    productName: '',
    productSlug: '',
    productId: '',
    supplierName: '',
    supplierId: '',
    destination: '',
  });
  const { data, loading, error, checkHealth } = useHealthCheck();
  const {
    wishlist,
    recentlyViewed,
    isWishlisted,
    toggleWishlist,
    recordRecentlyViewed,
    clearRecentlyViewed,
  } = useBuyerLists();

  const scrollToSection = (sectionId) => {
    setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  const handleViewProductDetails = async (product) => {
    setSelectedProduct(product);
    setRecommendationContext(product);
    recordRecentlyViewed(product);
    if (product?.slug || product?.id) {
      try {
        const res = await fetchProductByIdApi(product.slug || product.id);
        if (res?.product) {
          setSelectedProduct(res.product);
          setRecommendationContext(res.product);
          recordRecentlyViewed(res.product);
        }
      } catch {
        // Keep the already-loaded product object displayed cleanly
      }
    }
  };

  const handleOpenSupplierById = async (supplierIdOrSlug) => {
    if (!supplierIdOrSlug) return;
    try {
      const res = await fetchSupplierByIdApi(supplierIdOrSlug);
      if (res?.supplier) setSelectedSupplier(res.supplier);
    } catch {
      // Ignore missing supplier lookup
    }
  };

  const openSourcingEnquiry = ({
    enquiryType = 'sourcing',
    product = null,
    supplier = null,
    destination = '',
  } = {}) => {
    setEnquiryModal({
      isOpen: true,
      enquiryType,
      productName: product?.productName || product?.name || '',
      productSlug: product?.slug || '',
      productId: product?.id || '',
      supplierName: supplier?.companyName || product?.supplierName || '',
      supplierId: supplier?.id || product?.supplierId || '',
      destination: destination || '',
    });
  };

  const handleSearchSubmit = async ({ query, category, mode }) => {
    const label = query || category || 'All Products';
    setSearchState({
      ...INITIAL_RESULTS_STATE,
      hasSearched: true,
      loading: true,
      modeLabel: mode.label,
      queryLabel: label,
    });
    scrollToSection('search-results');

    try {
      if (mode.id === 'ai' && query) {
        const res = await aiSearchApi(query);
        setSearchState({
          ...INITIAL_RESULTS_STATE,
          hasSearched: true,
          modeLabel: 'AI Mode',
          queryLabel: query,
          results: res.results || [],
          dataSource: res.dataSource || '',
          notice: res.notice || null,
          aiUsed: res.aiUsed,
          extracted: res.extracted || null,
        });
      } else {
        const res = await searchProductsApi({ q: query, category });
        setSearchState({
          ...INITIAL_RESULTS_STATE,
          hasSearched: true,
          modeLabel: mode.label,
          queryLabel: label,
          results: res.results || [],
          dataSource: res.dataSource || '',
          notice: res.notice || null,
        });
      }
    } catch (err) {
      setSearchState({
        ...INITIAL_RESULTS_STATE,
        hasSearched: true,
        modeLabel: mode.label,
        queryLabel: label,
        error:
          err.response?.data?.message ||
          err.message ||
          'Unable to complete product search. Please ensure the backend server is running.',
      });
    }
  };

  const handleCategorySelect = async (categoryObj) => {
    setActiveCategoryObj(categoryObj);
    setActiveSubcategory(null);
    setSelectedCategory(categoryObj.name);
    setActiveTab('products');
    setSearchQuery('');

    await handleSearchSubmit({
      query: '',
      category: categoryObj.name,
      mode: { id: 'products', label: 'Category Browse' },
    });
  };

  const handleCategoryNameClick = async (categoryName) => {
    setSelectedCategory(categoryName);
    setActiveTab('products');
    setSearchQuery('');
    await handleSearchSubmit({
      query: '',
      category: categoryName,
      mode: { id: 'products', label: 'Category Browse' },
    });
  };

  const handleSubcategorySelect = async (subcategoryObj) => {
    if (!activeCategoryObj) return;
    setActiveSubcategory(subcategoryObj);

    const subQuery = subcategoryObj ? subcategoryObj.name : '';
    setSearchQuery(subQuery);

    await handleSearchSubmit({
      query: subQuery,
      category: activeCategoryObj.name,
      mode: {
        id: 'products',
        label: subcategoryObj ? 'Subcategory Filter' : 'Category Browse',
      },
    });
  };

  const handleClearCategory = () => {
    setActiveCategoryObj(null);
    setActiveSubcategory(null);
    setSelectedCategory('All Categories');
    setSearchQuery('');
    setSearchState(INITIAL_RESULTS_STATE);
    scrollToSection('product-categories');
  };

  const handleImageSearch = async (file) => {
    setUploadProgress(0);
    setSearchState({
      ...INITIAL_RESULTS_STATE,
      hasSearched: true,
      loading: true,
      modeLabel: 'Image Search',
      queryLabel: file.name,
    });
    scrollToSection('search-results');

    try {
      const res = await imageSearchApi(file, (event) => {
        if (event.total) {
          setUploadProgress(Math.round((event.loaded * 100) / event.total));
        }
      });
      setSearchState({
        ...INITIAL_RESULTS_STATE,
        hasSearched: true,
        modeLabel: 'Image Search',
        queryLabel: file.name,
        results: res.results || [],
        notice: res.notice || null,
      });
    } catch (err) {
      setSearchState({
        ...INITIAL_RESULTS_STATE,
        hasSearched: true,
        modeLabel: 'Image Search',
        queryLabel: file.name,
        error:
          err.response?.data?.message ||
          err.message ||
          'Image upload failed. Check file format and size limit (5 MB).',
      });
    }
  };

  const handleDocumentSearch = async (file) => {
    setUploadProgress(0);
    setSearchState({
      ...INITIAL_RESULTS_STATE,
      hasSearched: true,
      loading: true,
      modeLabel: 'Document Search',
      queryLabel: file.name,
    });
    scrollToSection('search-results');

    try {
      const res = await documentSearchApi(file, (event) => {
        if (event.total) {
          setUploadProgress(Math.round((event.loaded * 100) / event.total));
        }
      });
      setSearchState({
        ...INITIAL_RESULTS_STATE,
        hasSearched: true,
        modeLabel: 'Document Search',
        queryLabel: file.name,
        results: res.results || [],
        dataSource: res.dataSource || '',
        notice: res.notice || null,
        limitation: res.limitation || null,
        extractedKeywords: res.extractedKeywords || [],
        extractedTextPreview: res.extractedTextPreview || '',
        detectedCategory: res.detectedCategory || null,
      });
    } catch (err) {
      setSearchState({
        ...INITIAL_RESULTS_STATE,
        hasSearched: true,
        modeLabel: 'Document Search',
        queryLabel: file.name,
        error:
          err.response?.data?.message ||
          err.message ||
          'Document upload failed. Supported formats: PDF, DOCX, TXT (max 10 MB).',
      });
    }
  };

  const handleClearAllSearch = () => {
    setSearchQuery('');
    setSelectedCategory('All Categories');
    setActiveCategoryObj(null);
    setActiveSubcategory(null);
    setSearchState(INITIAL_RESULTS_STATE);
  };

  const sharedCollectionProps = {
    onViewDetails: handleViewProductDetails,
    onRequestQuote: (productName) => openQuote(productName),
    onCategoryClick: handleCategoryNameClick,
    onSupplierClick: handleOpenSupplierById,
    selectedCurrency,
    ratesData,
  };

  return (
    <div>
      <HeroSection
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        searchQuery={searchQuery}
        onChangeSearchQuery={setSearchQuery}
        selectedCategory={selectedCategory}
        onChangeCategory={setSelectedCategory}
        onSearchSubmit={handleSearchSubmit}
        onImageSearch={handleImageSearch}
        onDocumentSearch={handleDocumentSearch}
        isSearching={searchState.loading}
        uploadProgress={uploadProgress}
        onClearAllSearch={handleClearAllSearch}
        onOpenQuote={() => openQuote(searchQuery)}
        langCode={selectedLanguage?.code || 'en'}
      />

      <div className="mx-auto max-w-7xl space-y-10 px-4 py-12 sm:px-6">
        <SearchResultsSection
          state={searchState}
          onClear={handleClearAllSearch}
          onViewDetails={handleViewProductDetails}
          onRequestQuote={(productName) => openQuote(productName)}
        />

        <CategorySection
          activeCategory={activeCategoryObj}
          activeSubcategory={activeSubcategory}
          matchingCount={
            searchState.hasSearched && activeCategoryObj
              ? searchState.results.length
              : undefined
          }
          isSearching={searchState.loading}
          onSelectCategory={handleCategorySelect}
          onSelectSubcategory={handleSubcategorySelect}
          onClearCategory={handleClearCategory}
        />

        {/* Phase 5: Sections 04–07 */}
        <FeaturedProducts {...sharedCollectionProps} />
        <PopularProducts {...sharedCollectionProps} />
        <TrendingProducts {...sharedCollectionProps} />
        <NewArrivals {...sharedCollectionProps} />

        {/* Phase 6: Sections 08–12 */}
        <RecommendedProducts
          contextProduct={recommendationContext}
          activeCategory={
            selectedCategory !== 'All Categories' ? selectedCategory : ''
          }
          {...sharedCollectionProps}
        />

        <VerifiedSuppliers
          onViewProfile={(supplier) => setSelectedSupplier(supplier)}
          onEnquire={(supplier) =>
            openSourcingEnquiry({ enquiryType: 'general', supplier })
          }
        />

        <GlobalSourcing
          {...sharedCollectionProps}
          onOpenSourcingEnquiry={(country) =>
            openSourcingEnquiry({
              enquiryType: 'sourcing',
              destination: country,
            })
          }
        />

        <ExportProducts
          onViewDetails={handleViewProductDetails}
          onCategoryClick={handleCategoryNameClick}
          onSupplierClick={handleOpenSupplierById}
          onRequestExportEnquiry={(product) =>
            openSourcingEnquiry({ enquiryType: 'export', product })
          }
        />

        <ImportProducts
          onViewDetails={handleViewProductDetails}
          onCategoryClick={handleCategoryNameClick}
          onSupplierClick={handleOpenSupplierById}
          onRequestImportEnquiry={(product, destination) =>
            openSourcingEnquiry({
              enquiryType: 'import',
              product,
              destination,
            })
          }
        />

        {/* Phase 6: Sections 13–18 Vertical Product Collections */}
        <IndustrialProducts {...sharedCollectionProps} />
        <AgricultureProducts {...sharedCollectionProps} />
        <ElectronicsProducts {...sharedCollectionProps} />
        <AutomotiveProducts {...sharedCollectionProps} />
        <MedicalProducts {...sharedCollectionProps} />
        <ConsumerProducts {...sharedCollectionProps} />

        {/* Sections 27–28: Product Wishlist & Recently Viewed Products */}
        <BuyerDiscoveryLists
          wishlist={wishlist}
          recentlyViewed={recentlyViewed}
          onViewProduct={handleViewProductDetails}
          onRemoveWishlist={toggleWishlist}
          onEnquireProduct={(product) =>
            openSourcingEnquiry({ enquiryType: 'sourcing', product })
          }
          onClearRecent={clearRecentlyViewed}
        />

        {/* Sections 32–45 & 57–63: Trade Terms, Incoterms, Process, Conversion & FAQ */}
        <TradeInfoAndTrustSections
          user={user}
          onOpenAuth={openAuth}
          onOpenEnquiry={(enquiryType) => openSourcingEnquiry({ enquiryType })}
        />

        <section
          id="trade-capabilities"
          className="scroll-mt-28 grid gap-5 md:grid-cols-3"
        >
          {PLATFORM_PILLARS.map(({ icon: Icon, title, description }) => (
            <article
              key={title}
              className="rounded-xl border border-neon-border bg-white p-6 shadow-2xs transition-shadow hover:shadow-md"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-neon-orange/10 text-neon-orange">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-sm font-bold text-neon-navy">{title}</h2>
              <p className="mt-2 text-xs leading-relaxed text-neon-slate">
                {description}
              </p>
            </article>
          ))}
        </section>

        <section
          id="about-neon"
          className="scroll-mt-28 rounded-2xl border border-neon-border bg-neon-navy px-6 py-8 text-white sm:px-8"
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-neon-orange">
                <Globe2 className="h-3.5 w-3.5" />
                About NEON Marketplace
              </span>
              <h2 className="mt-2 text-xl font-bold tracking-tight sm:text-2xl">
                Built for Transparent International B2B Trade
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-slate-300 sm:text-sm">
                NEON brings product discovery, category browsing, supplier
                verification, global export/import sourcing, and structured
                vertical collections together in one corporate B2B marketplace.
              </p>
            </div>
            <button
              type="button"
              onClick={() => openSourcingEnquiry({ enquiryType: 'sourcing' })}
              className="shrink-0 cursor-pointer rounded-xl bg-neon-orange px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-neon-orange-dark"
            >
              Start a Sourcing Enquiry
            </button>
          </div>
        </section>

        <section id="system-status" className="scroll-mt-28">
          <StatusCard
            data={data}
            loading={loading}
            error={error}
            onRetry={checkHealth}
          />
        </section>
      </div>

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onRequestQuote={(productName) => openQuote(productName)}
        isWishlisted={isWishlisted(selectedProduct)}
        onToggleWishlist={toggleWishlist}
      />

      <SupplierProfile
        supplier={selectedSupplier}
        onClose={() => setSelectedSupplier(null)}
        onEnquire={(supplier) =>
          openSourcingEnquiry({ enquiryType: 'general', supplier })
        }
        onViewProductDetails={handleViewProductDetails}
      />

      <SourcingEnquiryForm
        isOpen={enquiryModal.isOpen}
        onClose={() =>
          setEnquiryModal((prev) => ({ ...prev, isOpen: false }))
        }
        enquiryType={enquiryModal.enquiryType}
        initialProductName={enquiryModal.productName}
        initialProductSlug={enquiryModal.productSlug}
        initialProductId={enquiryModal.productId}
        initialSupplierName={enquiryModal.supplierName}
        initialSupplierId={enquiryModal.supplierId}
        initialDestination={enquiryModal.destination}
        user={user}
        onOpenAuth={openAuth}
      />
    </div>
  );
}

export default HomePage;
