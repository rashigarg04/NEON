import { Route, Routes } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import HomePage from './pages/HomePage';
import ProductsPage from './pages/ProductsPage';
import ProductDetailPage from './pages/ProductDetailPage';
import SupplierPage from './pages/SupplierPage';
import VerificationPage from './pages/VerificationPage';
import SuppliersPage from './pages/SuppliersPage';
import DashboardPage from './pages/DashboardPage';
import EnquiriesPage from './pages/EnquiriesPage';
import OrdersPage from './pages/OrdersPage';

function App() {
  return (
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
      </Route>
    </Routes>
  );
}

export default App;
