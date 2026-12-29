import { Suspense, lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import HomePage from './pages/HomePage';

const ProductsPage = lazy(() => import('./pages/ProductsPage'));
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage'));
const SupplierPage = lazy(() => import('./pages/SupplierPage'));
const VerificationPage = lazy(() => import('./pages/VerificationPage'));
const SuppliersPage = lazy(() => import('./pages/SuppliersPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const EnquiriesPage = lazy(() => import('./pages/EnquiriesPage'));
const OrdersPage = lazy(() => import('./pages/OrdersPage'));
const AnalyticsPage = lazy(() => import('./pages/AnalyticsPage'));
const AdminAnalyticsPage = lazy(() => import('./pages/AdminAnalyticsPage'));
const OrganizationPage = lazy(() => import('./pages/OrganizationPage'));

function PageFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="mx-auto max-w-6xl px-4 py-12 text-center text-sm text-neon-slate"
    >
      Loading page...
    </div>
  );
}

function App() {
  return (
    <Suspense fallback={<PageFallback />}>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/products/:id" element={<ProductDetailPage />} />
          <Route path="/suppliers/:slug" element={<SupplierPage />} />
          <Route path="/verification" element={<VerificationPage />} />
          <Route path="/suppliers" element={<SuppliersPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/enquiries" element={<EnquiriesPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/admin/analytics" element={<AdminAnalyticsPage />} />
          <Route path="/organization" element={<OrganizationPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}

export default App;
