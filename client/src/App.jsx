import { Routes, Route, Navigate } from 'react-router-dom';
import ShopLayout from './components/ShopLayout.jsx';
import Home from './pages/shop/Home.jsx';
import ProductPage from './pages/shop/ProductPage.jsx';
import Checkout from './pages/shop/Checkout.jsx';
import OrderSuccess from './pages/shop/OrderSuccess.jsx';
import Login from './pages/shop/Login.jsx';
import Account from './pages/shop/Account.jsx';
import AdminLogin from './pages/admin/AdminLogin.jsx';
import AdminLayout from './pages/admin/AdminLayout.jsx';
import Dashboard from './pages/admin/Dashboard.jsx';
import AdminProducts from './pages/admin/Products.jsx';
import AdminOrders from './pages/admin/Orders.jsx';
import AdminCustomers from './pages/admin/Customers.jsx';
import AdminSources from './pages/admin/Sources.jsx';

export default function App() {
  return (
    <Routes>
      {/* Front-office */}
      <Route element={<ShopLayout />}>
        <Route index element={<Home />} />
        <Route path="produit/:slug" element={<ProductPage />} />
        <Route path="paiement" element={<Checkout />} />
        <Route path="merci/:number" element={<OrderSuccess />} />
        <Route path="connexion" element={<Login />} />
        <Route path="compte" element={<Account />} />
      </Route>

      {/* Back-office */}
      <Route path="admin/connexion" element={<AdminLogin />} />
      <Route path="admin" element={<AdminLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="commandes" element={<AdminOrders />} />
        <Route path="produits" element={<AdminProducts />} />
        <Route path="clients" element={<AdminCustomers />} />
        <Route path="sources" element={<AdminSources />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
