import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { ToastProvider } from './context/ToastContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AuthModal from './components/AuthModal';

import HomePage from './pages/HomePage';
import ShopPage from './pages/ShopPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import OrderSuccessPage from './pages/OrderSuccessPage';
import ProfilePage from './pages/ProfilePage';
import AddProductPage from './pages/AddProductPage';

function MainApp() {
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
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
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
      />

      <main style={{ flex: 1 }}>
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
          />
        )}

        {currentView === 'add-product' && (
          <AddProductPage
            onBack={() => setCurrentView('shop')}
            onProductCreated={handleProductCreated}
          />
        )}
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
