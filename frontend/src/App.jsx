import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useParams } from 'react-router-dom';

import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';

import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ScrollProgress } from './components/ScrollProgress';
import { BackToTop } from './components/BackToTop';
import { AiAssistantModal } from './components/AiAssistantModal';
import { ComparisonModal } from './components/ComparisonModal';
import { AuthModal } from './pages/AuthModal';
import { useReveal } from './hooks/useReveal';

import { Home } from './pages/Home';
import { Shop } from './pages/Shop';
import { ProductDetail } from './pages/ProductDetail';
import { CartCheckout } from './pages/CartCheckout';
import { OrdersPage } from './pages/OrdersPage';
import { UserProfile } from './pages/UserProfile';
import { SellerPortal } from './pages/SellerPortal';
import { AdminPortal } from './pages/AdminPortal';

/* ---------- Route wrappers ---------- */

const HomeRoute = () => {
  const navigate = useNavigate();
  return (
    <Home
      onOpenAi={() => window.dispatchEvent(new CustomEvent('open-ai'))}
      onSelectProduct={(product) => navigate(`/product/${product.id || product._id}`)}
      onOpenCompare={() => window.dispatchEvent(new CustomEvent('open-compare'))}
      compareItems={[]}
      setCompareItems={() => { }}
      setActivePage={(page) => navigate(`/${page === 'home' ? '' : page}`)}
    />
  );
};

const ShopRoute = () => {
  const navigate = useNavigate();
  const [q, setQ] = useState(new URLSearchParams(window.location.search).get('q') || '');
  return (
    <Shop
      onSelectProduct={(product) => navigate(`/product/${product.id || product._id}`)}
      searchQuery={q}
      setSearchQuery={setQ}
      compareItems={[]}
      setCompareItems={() => { }}
    />
  );
};

const ProductDetailRoute = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  return (
    <ProductDetail
      productId={id}
      onBack={() => navigate(-1)}
      onSelectProduct={(product) => navigate(`/product/${product.id || product._id}`)}
    />
  );
};

const CartRoute = () => {
  const navigate = useNavigate();
  return <CartCheckout onOrderSuccess={() => navigate('/orders')} />;
};

const ProfileRoute = () => {
  const navigate = useNavigate();
  return <UserProfile onNavigateSeller={() => navigate('/seller')} />;
};

/* ---------- Layout ---------- */

const MainApp = () => {
  useReveal();

  const [isAiOpen, setIsAiOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [compareItems, setCompareItems] = useState([]);

  useEffect(() => {
    const onAi = () => setIsAiOpen(true);
    const onAuth = () => setIsAuthOpen(true);
    const onCompare = () => setIsCompareOpen(true);
    window.addEventListener('open-ai', onAi);
    window.addEventListener('open-auth', onAuth);
    window.addEventListener('open-compare', onCompare);
    return () => {
      window.removeEventListener('open-ai', onAi);
      window.removeEventListener('open-auth', onAuth);
      window.removeEventListener('open-compare', onCompare);
    };
  }, []);

  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 selection:bg-cyan-500 selection:text-slate-950">
      <ScrollProgress />
      <BackToTop />

      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <Routes>
          <Route path="/" element={<HomeRoute />} />
          <Route path="/shop" element={<ShopRoute />} />
          <Route path="/product/:id" element={<ProductDetailRoute />} />
          <Route path="/cart" element={<CartRoute />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/profile" element={<ProfileRoute />} />
          <Route path="/seller" element={<SellerPortal />} />
          <Route path="/admin" element={<AdminPortal />} />
          <Route path="/wishlist" element={<ShopRoute />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <Footer />

      <AiAssistantModal
        isOpen={isAiOpen}
        onClose={() => setIsAiOpen(false)}
        onSelectProduct={(product) => navigate(`/product/${product.id || product._id}`)}
      />
      <ComparisonModal
        isOpen={isCompareOpen}
        onClose={() => setIsCompareOpen(false)}
        items={compareItems}
      />
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
      />
    </div>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <WishlistProvider>
            <MainApp />
          </WishlistProvider>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}