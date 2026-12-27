import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import QuoteModal from '../components/QuoteModal';
import AuthModal from '../components/AuthModal';
import NotificationBell from '../components/NotificationBell';
import MarketplaceAssistant from '../components/MarketplaceAssistant';
import useJumpToSection from '../hooks/useJumpToSection';
import api from '../services/api';

function MainLayout() {
  const { pathname } = useLocation();
  const jumpToSection = useJumpToSection();
  const [activeTab, setActiveTab] = useState('products');
  const [searchQuery, setSearchQuery] = useState('');
  const [quoteModalState, setQuoteModalState] = useState({
    isOpen: false,
    initialProduct: '',
  });
  const [authModalMode, setAuthModalMode] = useState(null);
  const [user, setUser] = useState(null);

  // Restore the sign-in after a page refresh.
  useEffect(() => {
    api.get('/auth/me').then((res) => setUser(res.data.user)).catch(() => setUser(null));
  }, []);

  const signOut = () => api.post('/auth/logout').then(() => setUser(null));

  const openQuote = (initialProduct = '') => {
    setQuoteModalState({ isOpen: true, initialProduct });
  };

  const handleSelectCategory = (category) => {
    setActiveTab('products');
    setSearchQuery(category);
    jumpToSection('product-discovery', 'center');
  };

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-neon-surface">
      <Navbar
        onSelectCategory={handleSelectCategory}
        onSelectDiscoveryTab={setActiveTab}
        onOpenQuote={() => openQuote()}
        onOpenAuth={setAuthModalMode}
      />

      <main className="flex-1">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-end gap-x-4 gap-y-2 px-4 pt-3 text-sm font-semibold text-neon-orange-dark">
          {user && (
            <>
              <span className="font-normal text-neon-navy">
                Signed in as {user.name} ({user.role}){' '}
                <button type="button" onClick={signOut} className="cursor-pointer font-semibold underline">
                  Sign out
                </button>
              </span>
              <NotificationBell user={user} />
            </>
          )}
          {user && user.role !== 'buyer' && (
            <Link to="/verification" className="hover:underline">
              Verification
            </Link>
          )}
{user?.role === 'supplier' && (
  <Link to="/dashboard" className="hover:underline">Dashboard</Link>
)}
{user && user.role !== 'admin' && (
  <>
    <Link to="/enquiries" className="hover:underline">Enquiries</Link>
    <Link to="/orders" className="hover:underline">Orders</Link>
  </>
)}
<Link to="/suppliers" className="hover:underline">Suppliers</Link>
          <Link to={pathname === '/' ? '/products' : '/'} className="hover:underline">
            {pathname === '/' ? 'Browse and filter all products' : 'Back to home'}
          </Link>
        </div>

        <Outlet
          context={{
            activeTab,
            setActiveTab,
            searchQuery,
            setSearchQuery,
            openQuote,
            openAuth: setAuthModalMode,
            user,
          }}
        />
      </main>

      <Footer />

      <QuoteModal
        isOpen={quoteModalState.isOpen}
        initialProduct={quoteModalState.initialProduct}
        user={user}
        onOpenAuth={setAuthModalMode}
        onClose={() => setQuoteModalState({ isOpen: false, initialProduct: '' })}
      />

      <AuthModal
        mode={authModalMode}
        user={user}
        onSignedIn={setUser}
        onClose={() => setAuthModalMode(null)}
      />

      <MarketplaceAssistant />
    </div>
  );
}

export default MainLayout;