import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Marketplace } from './pages/Marketplace';
import { ProductDetails } from './pages/ProductDetails';
import { Cart } from './pages/Cart';
import { Checkout } from './pages/Checkout';
import { Wishlist } from './pages/Wishlist';
import { Profile } from './pages/Profile';
import SupportCenter from './pages/SupportCenter';
import Blog from './pages/Blog';
import { OrderDetails } from './pages/OrderDetails';

import { AdminLayout } from './components/AdminLayout';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminOrders } from './pages/admin/AdminOrders';
import { AdminProducts } from './pages/admin/AdminProducts';
import { AdminCustomers } from './pages/admin/AdminCustomers';
import { AdminVendors } from './pages/admin/AdminVendors';
import { AdminMarketing } from './pages/admin/AdminMarketing';
import { AdminCMS } from './pages/admin/AdminCMS';
import { AdminSupport } from './pages/admin/AdminSupport';
import { VendorApply } from './pages/vendor/VendorApply';
import { VendorLayout } from './components/VendorLayout';
import { VendorDashboard } from './pages/vendor/VendorDashboard';
import { VendorProducts } from './pages/vendor/VendorProducts';

import { ProtectedRoute } from './components/ProtectedRoute';

import { Storefront } from './pages/Storefront';
import { PortalSettings } from './pages/admin/PortalSettings';

function App() {
  return (
    <Router>
      <Routes>
        {/* Public / Customer Routes */}
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="marketplace" element={<Marketplace />} />
          <Route path="product/:id" element={<ProductDetails />} />
          <Route path="store/:id" element={<Storefront />} />
          <Route path="cart" element={<Cart />} />
          <Route path="checkout" element={
            <ProtectedRoute>
              <Checkout />
            </ProtectedRoute>
          } />
          <Route path="wishlist" element={
            <ProtectedRoute>
              <Wishlist />
            </ProtectedRoute>
          } />
          <Route path="profile" element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } />
          <Route path="support" element={<SupportCenter />} />
          <Route path="blog" element={<Blog />} />
          <Route path="order/:id" element={
            <ProtectedRoute>
              <OrderDetails />
            </ProtectedRoute>
          } />
          <Route path="vendor/apply" element={
            <ProtectedRoute>
              <VendorApply />
            </ProtectedRoute>
          } />
        </Route>

        {/* Unified Management Portal */}
        <Route path="/watumall" element={
          <ProtectedRoute allowedRoles={['admin', 'vendor']}>
            <AdminLayout />
          </ProtectedRoute>
        }>
          <Route index element={<AdminDashboard />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="customers" element={<AdminCustomers />} />
          <Route path="vendors" element={<AdminVendors />} />
          <Route path="marketing" element={<AdminMarketing />} />
          <Route path="cms" element={<AdminCMS />} />
          <Route path="support" element={<AdminSupport />} />
          <Route path="settings" element={<PortalSettings />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
