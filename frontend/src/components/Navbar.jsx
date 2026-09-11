import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  ShoppingCart,
  User,
  PlusCircle,
  Menu,
  X,
  LogOut,
  Package,
  Layers,
  Sparkles,
  ChevronDown,
  Heart,
  Laptop,
  Headphones,
  Watch,
  Gamepad2,
  Shirt,
  Home,
  Tag,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const Navbar = ({
  currentView,
  setCurrentView,
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  onOpenAuth,
}) => {
  const { user, isAuthenticated, logout } = useAuth();
  const { itemsCount, wishlist, superCoins } = useCart();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchContainerRef = useRef(null);

  const categoryItems = [
    { name: 'All', icon: Layers },
    { name: 'Electronics', icon: Laptop },
    { name: 'Audio & Sound', icon: Headphones },
    { name: 'Wearables', icon: Watch },
    { name: 'Gaming', icon: Gamepad2 },
    { name: 'Fashion', icon: Shirt },
    { name: 'Home & Living', icon: Home },
  ];

  // Live auto-suggestions fetch
  useEffect(() => {
    if (!searchQuery || searchQuery.trim().length < 2) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/products?keyword=${encodeURIComponent(searchQuery)}&limit=5`);
        const data = await res.json();
        if (data.success) {
          setSuggestions(data.products || []);
        }
      } catch (e) {
        // silent fail
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Click outside to close suggestions
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setShowSuggestions(false);
    setCurrentView('shop');
  };

  const handleSelectSuggestion = (product) => {
    setShowSuggestions(false);
    setCurrentView({ view: 'product', id: product._id });
  };

  const handleCategoryClick = (catName) => {
    setSelectedCategory(catName);
    setCurrentView('shop');
    window.scrollTo(0, 0);
  };

  return (
    <header style={{ position: 'sticky', top: 0, zIndex: 1000, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
      {/* Flipkart Brand Blue Top Header */}
      <div
        style={{
          backgroundColor: '#2874f0',
          color: '#ffffff',
          padding: '10px 0',
        }}
      >
        <div className="container">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '24px',
            }}
          >
            {/* Brand Logo (Flipkart Style) */}
            <div
              onClick={() => {
                setCurrentView('home');
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              style={{
                cursor: 'pointer',
                userSelect: 'none',
                display: 'flex',
                flexDirection: 'column',
                lineHeight: 1,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span
                  style={{
                    fontFamily: 'var(--font-heading)',
                    fontSize: '1.45rem',
                    fontWeight: 800,
                    letterSpacing: '-0.02em',
                    color: '#ffffff',
                    fontStyle: 'italic',
                  }}
                >
                  NEXUS
                </span>
              </div>
              <div
                style={{
                  fontSize: '0.7rem',
                  fontStyle: 'italic',
                  color: '#f0f0f0',
                  marginTop: '1px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '3px',
                }}
              >
                <span>Explore</span>
                <span style={{ color: '#ffe500', fontWeight: 800 }}>Plus</span>
                <span style={{ color: '#ffe500', fontSize: '0.8rem' }}>✦</span>
              </div>
            </div>

            {/* Flipkart Wide Search Bar with Live Suggestions */}
            <div
              ref={searchContainerRef}
              style={{
                flex: 1,
                maxWidth: '620px',
                position: 'relative',
              }}
            >
              <form onSubmit={handleSearchSubmit}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    backgroundColor: '#ffffff',
                    borderRadius: '2px',
                    boxShadow: '0 2px 4px 0 rgba(0,0,0,.23)',
                    padding: '0 8px 0 16px',
                    height: '38px',
                  }}
                >
                  <input
                    type="text"
                    placeholder="Search for products, brands and more"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setShowSuggestions(true);
                    }}
                    onFocus={() => setShowSuggestions(true)}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      outline: 'none',
                      color: '#212121',
                      fontSize: '0.9rem',
                      width: '100%',
                      fontWeight: 400,
                    }}
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: '#878787',
                        cursor: 'pointer',
                        padding: '4px',
                        display: 'flex',
                        alignItems: 'center',
                      }}
                    >
                      <X size={16} />
                    </button>
                  )}
                  <button
                    type="submit"
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: '#2874f0',
                      cursor: 'pointer',
                      padding: '6px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Search size={19} />
                  </button>
                </div>
              </form>

              {/* Suggestions Dropdown (Clean White Card) */}
              {showSuggestions && suggestions.length > 0 && (
                <div
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 4px)',
                    left: 0,
                    right: 0,
                    zIndex: 2000,
                    backgroundColor: '#ffffff',
                    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.15)',
                    borderRadius: '4px',
                    border: '1px solid #e2e8f0',
                    maxHeight: '340px',
                    overflowY: 'auto',
                  }}
                >
                  <div style={{ padding: '8px 14px', fontSize: '0.72rem', color: '#878787', fontWeight: 700, textTransform: 'uppercase', borderBottom: '1px solid #f1f5f9' }}>
                    Suggested Products
                  </div>
                  {suggestions.map((item) => (
                    <div
                      key={item._id}
                      onClick={() => handleSelectSuggestion(item)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        padding: '10px 14px',
                        borderBottom: '1px solid #f8fafc',
                        cursor: 'pointer',
                        transition: 'background 0.15s ease',
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#ffffff'}
                    >
                      <img
                        src={item.images[0]}
                        alt={item.title}
                        style={{ width: '42px', height: '42px', objectFit: 'contain', backgroundColor: '#f8fafc', borderRadius: '4px', padding: '2px' }}
                      />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: '0.88rem', fontWeight: 600, color: '#212121', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {item.title}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: '#878787', display: 'flex', gap: '8px', alignItems: 'center' }}>
                          <span>{item.category}</span>
                          <strong style={{ color: '#388e3c' }}>${item.discountPrice || item.price}</strong>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Desktop Actions */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
              {/* SuperCoins Indicator */}
              <div
                className="supercoin-pill"
                title="Your Nexus SuperCoins Balance"
                style={{
                  backgroundColor: '#ffffff',
                  color: '#2874f0',
                  border: 'none',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                  fontWeight: 700,
                  fontSize: '0.78rem',
                  padding: '5px 10px',
                  borderRadius: '4px',
                  cursor: 'pointer',
                }}
                onClick={() => setCurrentView('profile')}
              >
                <span style={{ color: '#ffc200' }}>✦</span>
                <span>{superCoins} Coins</span>
              </div>

              {/* Sell on Nexus / Become a Seller */}
              <button
                onClick={() => {
                  if (!isAuthenticated) {
                    onOpenAuth();
                  } else {
                    setCurrentView('add-product');
                  }
                }}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#ffffff',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  cursor: 'pointer',
                  padding: '6px 8px',
                  borderRadius: '4px',
                }}
                title="Add your product to the marketplace"
              >
                <PlusCircle size={16} color="#ffe500" />
                <span>Become a Seller</span>
              </button>

              {/* Login / Profile Dropdown Button */}
              {isAuthenticated ? (
                <div style={{ position: 'relative' }}>
                  <button
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      background: '#ffffff',
                      border: 'none',
                      padding: '6px 14px',
                      borderRadius: '2px',
                      cursor: 'pointer',
                      color: '#2874f0',
                      fontWeight: 700,
                      fontSize: '0.9rem',
                    }}
                  >
                    <span>{user.name.split(' ')[0]}</span>
                    <ChevronDown size={14} />
                  </button>

                  {dropdownOpen && (
                    <div
                      style={{
                        position: 'absolute',
                        right: 0,
                        top: 'calc(100% + 8px)',
                        minWidth: '220px',
                        backgroundColor: '#ffffff',
                        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.15)',
                        borderRadius: '4px',
                        border: '1px solid #e2e8f0',
                        padding: '6px 0',
                        zIndex: 2000,
                      }}
                      onClick={() => setDropdownOpen(false)}
                    >
                      <div style={{ padding: '10px 16px', borderBottom: '1px solid #f1f5f9' }}>
                        <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#212121' }}>
                          {user.name}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: '#878787' }}>
                          {user.email}
                        </div>
                      </div>

                      <button
                        onClick={() => setCurrentView('profile')}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          width: '100%',
                          padding: '10px 16px',
                          background: 'transparent',
                          border: 'none',
                          color: '#212121',
                          fontSize: '0.88rem',
                          cursor: 'pointer',
                          textAlign: 'left',
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                      >
                        <Package size={16} color="#2874f0" />
                        <span>My Orders</span>
                      </button>

                      <button
                        onClick={() => setCurrentView('cart')}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          width: '100%',
                          padding: '10px 16px',
                          background: 'transparent',
                          border: 'none',
                          color: '#212121',
                          fontSize: '0.88rem',
                          cursor: 'pointer',
                          textAlign: 'left',
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                      >
                        <Heart size={16} color="#e11d48" />
                        <span>Wishlist ({wishlist.length})</span>
                      </button>

                      <button
                        onClick={() => setCurrentView('add-product')}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          width: '100%',
                          padding: '10px 16px',
                          background: 'transparent',
                          border: 'none',
                          color: '#212121',
                          fontSize: '0.88rem',
                          cursor: 'pointer',
                          textAlign: 'left',
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                      >
                        <PlusCircle size={16} color="#388e3c" />
                        <span>Add New Product</span>
                      </button>

                      <div style={{ borderTop: '1px solid #f1f5f9', margin: '4px 0' }} />

                      <button
                        onClick={logout}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          width: '100%',
                          padding: '10px 16px',
                          background: 'transparent',
                          border: 'none',
                          color: '#e11d48',
                          fontSize: '0.88rem',
                          cursor: 'pointer',
                          textAlign: 'left',
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#fff1f2'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                      >
                        <LogOut size={16} />
                        <span>Logout</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  onClick={onOpenAuth}
                  style={{
                    backgroundColor: '#ffffff',
                    color: '#2874f0',
                    fontWeight: 700,
                    fontSize: '0.9rem',
                    padding: '6px 20px',
                    borderRadius: '2px',
                    border: 'none',
                    cursor: 'pointer',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                  }}
                >
                  Login
                </button>
              )}

              {/* Cart Button with Count Badge */}
              <button
                onClick={() => setCurrentView('cart')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: 'transparent',
                  border: 'none',
                  color: '#ffffff',
                  fontWeight: 600,
                  fontSize: '0.92rem',
                  cursor: 'pointer',
                  position: 'relative',
                  padding: '6px 10px',
                }}
                title="View Shopping Cart"
              >
                <div style={{ position: 'relative' }}>
                  <ShoppingCart size={20} />
                  {itemsCount > 0 && (
                    <span
                      style={{
                        position: 'absolute',
                        top: '-8px',
                        right: '-8px',
                        backgroundColor: '#ff6161',
                        color: '#ffffff',
                        fontSize: '0.7rem',
                        fontWeight: 800,
                        width: '18px',
                        height: '18px',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        border: '1px solid #2874f0',
                      }}
                    >
                      {itemsCount}
                    </span>
                  )}
                </div>
                <span>Cart</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Flipkart Category Strip Bar (Desktop Subnav) */}
      <div
        style={{
          backgroundColor: '#ffffff',
          borderBottom: '1px solid #e5e7eb',
          boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
        }}
      >
        <div className="container">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '8px 0',
              overflowX: 'auto',
              scrollbarWidth: 'none',
            }}
          >
            {categoryItems.map((cat) => {
              const IconComp = cat.icon;
              const isActive = selectedCategory === cat.name;

              return (
                <button
                  key={cat.name}
                  onClick={() => handleCategoryClick(cat.name)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    background: isActive ? '#eff6ff' : 'transparent',
                    border: 'none',
                    borderRadius: '4px',
                    padding: '8px 14px',
                    cursor: 'pointer',
                    color: isActive ? '#2874f0' : '#212121',
                    fontWeight: isActive ? 700 : 500,
                    fontSize: '0.88rem',
                    transition: 'all 0.15s ease',
                    whiteSpace: 'nowrap',
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) e.currentTarget.style.color = '#2874f0';
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) e.currentTarget.style.color = '#212121';
                  }}
                >
                  <IconComp size={18} color={isActive ? '#2874f0' : '#64748b'} />
                  <span>{cat.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
