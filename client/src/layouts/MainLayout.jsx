import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import QuoteModal from '../components/QuoteModal';
import AuthNoticeModal from '../components/AuthNoticeModal';

function MainLayout() {
  const [activeTab, setActiveTab] = useState('products');
  const [searchQuery, setSearchQuery] = useState('');
  const [quoteModalState, setQuoteModalState] = useState({
    isOpen: false,
    initialProduct: '',
  });
  const [authModalMode, setAuthModalMode] = useState(null);

  const openQuote = (initialProduct = '') => {
    setQuoteModalState({ isOpen: true, initialProduct });
  };

  const handleSelectCategory = (category) => {
    setActiveTab('products');
    setSearchQuery(category);
    const discoveryEl = document.getElementById('product-discovery');
    if (discoveryEl) {
      discoveryEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-neon-surface">
      <Navbar
        onSelectCategory={handleSelectCategory}
        onSelectDiscoveryTab={setActiveTab}
        onOpenQuote={() => openQuote()}
        onOpenAuth={setAuthModalMode}
      />

      <main className="flex-1">
        <Outlet
          context={{
            activeTab,
            setActiveTab,
            searchQuery,
            setSearchQuery,
            openQuote,
            openAuth: setAuthModalMode,
          }}
        />
      </main>

      <Footer />

      <QuoteModal
        isOpen={quoteModalState.isOpen}
        initialProduct={quoteModalState.initialProduct}
        onClose={() => setQuoteModalState({ isOpen: false, initialProduct: '' })}
      />

      <AuthNoticeModal
        mode={authModalMode}
        onClose={() => setAuthModalMode(null)}
      />
    </div>
  );
}

export default MainLayout;
