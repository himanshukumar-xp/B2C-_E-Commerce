import React, { useState, useEffect, lazy, Suspense } from 'react';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { ToastProvider } from './context/ToastContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AuthModal from './components/AuthModal';

// Pages are lazy-loaded so the first paint downloads only the shell +
// current page, not every page's code.
const HomePage = lazy(() => import('./pages/HomePage'));
const ShopPage = lazy(() => import('./pages/ShopPage'));
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage'));
const CartPage = lazy(() => import('./pages/CartPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const OrderSuccessPage = lazy(() => import('./pages/OrderSuccessPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const AddProductPage = lazy(() => import('./pages/AddProductPage'));
import './App.css';

function MainApp() {
  // Theme state - light by default, remembered if the user switches
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('nexus_theme') || 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('nexus_theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Navigation State
  const [currentView, setCurrentView] = useState('home'); // 'home' | 'shop' | 'cart' | 'checkout' | 'profile' | 'add-product' | 'order-success'
  const [activeProductId, setActiveProductId] = useState(null);
  const [lastPlacedOrder, setLastPlacedOrder] = useState(null);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Auth Modal State
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  const handleViewProduct = (productId) => {
    setActiveProductId(productId);
    setCurrentView('product');
    window.scrollTo(0, 0);
  };

  const handleSelectCategory = (cat) => {
    setSelectedCategory(cat);
    setCurrentView('shop');
    window.scrollTo(0, 0);
  };

  const handleNavigateShop = () => {
    setCurrentView('shop');
    window.scrollTo(0, 0);
  };

  const handleOrderComplete = (order) => {
    setLastPlacedOrder(order);
    setCurrentView('order-success');
    window.scrollTo(0, 0);
  };

  const handleProductCreated = (newProductId) => {
    setActiveProductId(newProductId);
    setCurrentView('product');
    window.scrollTo(0, 0);
  };

  return (
    <div className="app-root">
      <Navbar
        currentView={currentView}
        setCurrentView={(view) => {
          if (typeof view === 'object' && view.view === 'product') {
            setActiveProductId(view.id);
            setCurrentView('product');
          } else {
            setCurrentView(view);
          }
          window.scrollTo(0, 0);
        }}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        onOpenAuth={() => setIsAuthOpen(true)}
        theme={theme}
        toggleTheme={toggleTheme}
      />

      <main className="main-content">
        <Suspense
          fallback={
            <div className="container" style={{ padding: '24px 20px' }}>
              <div className="skeleton" style={{ height: '320px', borderRadius: 'var(--radius-lg)' }} />
            </div>
          }
        >
        {currentView === 'home' && (
          <HomePage
            onNavigateShop={handleNavigateShop}
            onViewProduct={handleViewProduct}
            onSelectCategory={handleSelectCategory}
          />
        )}

        {currentView === 'shop' && (
          <ShopPage
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            onViewProduct={handleViewProduct}
          />
        )}

        {currentView === 'product' && (
          <ProductDetailPage
            productId={activeProductId}
            onBack={() => setCurrentView('shop')}
            onNavigateCheckout={() => setCurrentView('checkout')}
            onOpenAuth={() => setIsAuthOpen(true)}
          />
        )}

        {currentView === 'cart' && (
          <CartPage
            onNavigateCheckout={() => setCurrentView('checkout')}
            onContinueShopping={() => setCurrentView('shop')}
          />
        )}

        {currentView === 'checkout' && (
          <CheckoutPage
            onBack={() => setCurrentView('cart')}
            onOrderComplete={handleOrderComplete}
            onOpenAuth={() => setIsAuthOpen(true)}
          />
        )}

        {currentView === 'order-success' && (
          <OrderSuccessPage
            order={lastPlacedOrder}
            onTrackOrders={() => setCurrentView('profile')}
            onContinueShopping={() => setCurrentView('shop')}
          />
        )}

        {currentView === 'profile' && (
          <ProfilePage
            onOpenShop={() => setCurrentView('shop')}
            onViewProduct={handleViewProduct}
          />
        )}

        {currentView === 'add-product' && (
          <AddProductPage
            onBack={() => setCurrentView('shop')}
            onProductCreated={handleProductCreated}
          />
        )}
        </Suspense>
      </main>

      <Footer
        setCurrentView={(view) => {
          setCurrentView(view);
          window.scrollTo(0, 0);
        }}
        setSelectedCategory={handleSelectCategory}
      />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
      />
    </div>
  );
}

function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <CartProvider>
          <MainApp />
        </CartProvider>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
