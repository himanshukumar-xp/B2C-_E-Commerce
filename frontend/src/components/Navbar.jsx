import React, { useState, useEffect, useRef } from 'react';
import { API_BASE, apiFetch } from '../config';
import { getAllProducts } from '../data/products';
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
  ShoppingBag,
  ChevronDown,
  Heart,
  Laptop,
  Headphones,
  Watch,
  Gamepad2,
  Shirt,
  Home,
  Tag,
  Sun,
  Moon,
  Check,
  Coins,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

const Navbar = ({
  currentView,
  setCurrentView,
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  onOpenAuth,
  theme,
  toggleTheme,
}) => {
  const { user, isAuthenticated, logout } = useAuth();
  const { itemsCount, wishlist, superCoins, totalPrice } = useCart();
  const { addToast } = useToast();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [copiedCoupon, setCopiedCoupon] = useState(false);

  const searchContainerRef = useRef(null);
  const searchInputRef = useRef(null);
  const dropdownRef = useRef(null);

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

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await apiFetch(`${API_BASE}/products?keyword=${encodeURIComponent(searchQuery)}&limit=5`, {
          signal: controller.signal,
        });
        const data = await res.json();
        if (data.success) {
          setSuggestions(data.products || []);
        } else {
          throw new Error('search unavailable');
        }
      } catch (e) {
        if (controller.signal.aborted) return;
        // Backend unreachable: search the bundled catalog instead.
        const q = searchQuery.trim().toLowerCase();
        setSuggestions(
          getAllProducts().filter((p) =>
            [p.title, p.brand, p.description, p.category].join(' ').toLowerCase().includes(q)
          ).slice(0, 5)
        );
      }
    }, 200);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery]);

  // Global keyboard shortcut for search (⌘K or /)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Click outside to close dropdowns
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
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

  const handleCopyCoupon = () => {
    navigator.clipboard.writeText('SAVE20');
    setCopiedCoupon(true);
    addToast('Coupon SAVE20 copied! Apply at checkout for 20% off.', 'success');
    setTimeout(() => setCopiedCoupon(false), 2500);
  };

  return (
    <header className="app-header" style={{ position: 'sticky', top: 0, zIndex: 1000, width: '100%' }}>
      {/* Top announcement bar */}
      <div
        style={{
          background: '#1e3a5f',
          color: '#ffffff',
          fontSize: '0.78rem',
          fontWeight: 600,
          padding: '6px 0',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.22)',
                padding: '2px 7px',
                borderRadius: '9999px',
                fontSize: '0.7rem',
                letterSpacing: '0.04em',
                fontWeight: 800,
                textTransform: 'uppercase',
              }}
            >
              Offer
            </span>
            <span>Get 20% off with this code:</span>
            <button
              onClick={handleCopyCoupon}
              style={{
                background: 'rgba(255, 255, 255, 0.2)',
                border: '1px solid rgba(255, 255, 255, 0.4)',
                borderRadius: '6px',
                color: '#ffffff',
                padding: '2px 8px',
                fontSize: '0.72rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255, 255, 255, 0.35)')}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)')}
            >
              {copiedCoupon ? <Check size={12} /> : <Tag size={12} />}
              <span>{copiedCoupon ? 'Copied' : 'SAVE20'}</span>
            </button>
          </div>

          <div
            className="nav-announce-right"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '18px',
              fontSize: '0.76rem',
              opacity: 0.95,
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
              <ShieldCheck size={13} /> Free shipping over $50
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
              Easy returns within 30 days
            </span>
          </div>
        </div>
      </div>

      {/* Main navigation bar */}
      <div
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderBottom: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-sm)',
          transition: 'all 0.3s ease',
        }}
      >
        <div className="container">
          <div
            className="nav-main-row"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '20px',
              height: '68px',
            }}
          >
            {/* Logo Brand */}
            <div
              onClick={() => {
                setCurrentView('home');
                window.scrollTo(0, 0);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                cursor: 'pointer',
                userSelect: 'none',
              }}
            >
              <div
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '8px',
                  background: '#2563eb',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative',
                }}
              >
                <ShoppingBag size={20} color="#ffffff" />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span
                  style={{
                    fontFamily: 'var(--font-heading)',
                    fontWeight: 700,
                    fontSize: '1.35rem',
                    letterSpacing: '-0.02em',
                    lineHeight: 1.05,
                  }}
                >
                  <span className="gradient-text">Nexus</span>
                </span>
                <span
                  style={{
                    fontSize: '0.68rem',
                    fontWeight: 600,
                    color: 'var(--text-dim)',
                  }}
                >
                  online store
                </span>
              </div>
            </div>

            {/* Smart Search Bar with live auto-suggestions & shortcut */}
            <div
              ref={searchContainerRef}
              className="nav-search"
              style={{
                position: 'relative',
                flex: '1',
                maxWidth: '560px',
              }}
            >
              <form
                onSubmit={handleSearchSubmit}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  backgroundColor: 'var(--bg-input)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-full)',
                  padding: '4px 6px 4px 16px',
                  boxShadow: 'var(--shadow-xs)',
                  transition: 'all var(--transition-fast)',
                }}
              >
                <Search size={18} color="var(--text-muted)" style={{ flexShrink: 0, marginRight: '10px' }} />
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Search products, brands and categories..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setShowSuggestions(true);
                  }}
                  onFocus={() => setShowSuggestions(true)}
                  style={{
                    flex: 1,
                    border: 'none',
                    background: 'transparent',
                    outline: 'none',
                    fontSize: '0.9rem',
                    color: 'var(--text-main)',
                  }}
                />
                <span
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    backgroundColor: 'var(--bg-subtle)',
                    color: 'var(--text-dim)',
                    borderRadius: 'var(--radius-xs)',
                    padding: '2px 7px',
                    fontSize: '0.72rem',
                    fontFamily: 'var(--font-mono)',
                    fontWeight: 600,
                    marginRight: '6px',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  ⌘K
                </span>
                <button
                  type="submit"
                  className="btn btn-primary btn-sm"
                  style={{ borderRadius: 'var(--radius-full)', padding: '6px 16px' }}
                >
                  Search
                </button>
              </form>

              {/* Suggestions Dropdown */}
              {showSuggestions && suggestions.length > 0 && (
                <div
                  className="glass-panel"
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 8px)',
                    left: 0,
                    right: 0,
                    borderRadius: 'var(--radius-lg)',
                    padding: '8px',
                    zIndex: 1050,
                    boxShadow: 'var(--shadow-lg)',
                    maxHeight: '340px',
                    overflowY: 'auto',
                  }}
                >
                  <div
                    style={{
                      padding: '6px 12px 4px',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      color: 'var(--text-dim)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                    }}
                  >
                    Quick Results
                  </div>
                  {suggestions.map((item) => (
                    <div
                      key={item._id}
                      onClick={() => handleSelectSuggestion(item)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        padding: '8px 12px',
                        borderRadius: 'var(--radius-md)',
                        cursor: 'pointer',
                        transition: 'background-color 0.15s',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-card-hover)')}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                    >
                      <img
                        src={item.image || (item.images && item.images[0])}
                        alt={item.title}
                        style={{
                          width: '40px',
                          height: '40px',
                          objectFit: 'contain',
                          borderRadius: '6px',
                          backgroundColor: 'var(--bg-subtle)',
                          padding: '2px',
                        }}
                      />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div
                          style={{
                            fontSize: '0.86rem',
                            fontWeight: 600,
                            color: 'var(--text-main)',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {item.title}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '2px' }}>
                          <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)' }}>
                            ${(item.discountPrice || item.price).toFixed(2)}
                          </span>
                          <span
                            style={{
                              fontSize: '0.7rem',
                              color: 'var(--text-dim)',
                              backgroundColor: 'var(--bg-subtle)',
                              padding: '1px 6px',
                              borderRadius: '4px',
                            }}
                          >
                            {item.category}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Nav Clusters & Action Icons */}
            <div className="nav-icons" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              {/* Theme Toggle Button */}
              <button
                onClick={toggleTheme}
                title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: 'var(--radius-full)',
                  border: '1px solid var(--border-subtle)',
                  backgroundColor: 'var(--bg-card)',
                  color: 'var(--text-main)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'var(--primary)';
                  e.currentTarget.style.transform = 'rotate(15deg)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'var(--border-subtle)';
                  e.currentTarget.style.transform = 'rotate(0deg)';
                }}
              >
                {theme === 'dark' ? <Sun size={18} color="#f59e0b" /> : <Moon size={18} color="#2563eb" />}
              </button>

              {/* SuperCoins Pill */}
              <div
                className="supercoin-pill"
                title="Your SuperCoins balance"
                style={{ display: 'flex', alignItems: 'center', gap: '5px', cursor: 'default' }}
              >
                <Coins size={14} color="#f59e0b" />
                <span>{superCoins}</span>
              </div>

              {/* Wishlist Button */}
              <button
                onClick={() => setCurrentView('profile')}
                title="View Wishlist"
                style={{
                  position: 'relative',
                  width: '38px',
                  height: '38px',
                  borderRadius: 'var(--radius-full)',
                  border: '1px solid var(--border-subtle)',
                  backgroundColor: 'var(--bg-card)',
                  color: 'var(--text-main)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'var(--accent-rose)')}
                onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'var(--border-subtle)')}
              >
                <Heart size={18} color={wishlist.length > 0 ? '#f43f5e' : 'var(--text-body)'} />
                {wishlist.length > 0 && (
                  <span
                    style={{
                      position: 'absolute',
                      top: '-3px',
                      right: '-3px',
                      backgroundColor: '#f43f5e',
                      color: '#ffffff',
                      fontSize: '0.66rem',
                      fontWeight: 800,
                      width: '18px',
                      height: '18px',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 2px 6px rgba(244, 63, 94, 0.4)',
                    }}
                  >
                    {wishlist.length}
                  </span>
                )}
              </button>

              {/* Cart Button */}
              <button
                onClick={() => setCurrentView('cart')}
                className="btn btn-primary"
                style={{
                  borderRadius: 'var(--radius-full)',
                  padding: '8px 16px',
                  gap: '8px',
                }}
              >
                <div style={{ position: 'relative' }}>
                  <ShoppingCart size={18} />
                  {itemsCount > 0 && (
                    <span
                      style={{
                        position: 'absolute',
                        top: '-8px',
                        right: '-10px',
                        backgroundColor: '#ffffff',
                        color: '#4f46e5',
                        fontSize: '0.68rem',
                        fontWeight: 900,
                        width: '18px',
                        height: '18px',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
                      }}
                    >
                      {itemsCount}
                    </span>
                  )}
                </div>
                <span style={{ fontSize: '0.88rem' }}>
                  ${totalPrice > 0 ? totalPrice.toFixed(2) : 'Cart'}
                </span>
              </button>

              {/* User Account / Auth Dropdown */}
              <div ref={dropdownRef} style={{ position: 'relative' }}>
                {isAuthenticated ? (
                  <button
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '5px 12px 5px 6px',
                      borderRadius: 'var(--radius-full)',
                      border: '1px solid var(--border-subtle)',
                      backgroundColor: 'var(--bg-card)',
                      cursor: 'pointer',
                      color: 'var(--text-main)',
                    }}
                  >
                    <div
                      style={{
                        width: '30px',
                        height: '30px',
                        borderRadius: '50%',
                        background: 'var(--primary-gradient)',
                        color: '#ffffff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 700,
                        fontSize: '0.82rem',
                      }}
                    >
                      {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                    </div>
                    <span style={{ fontSize: '0.86rem', fontWeight: 600 }}>
                      {user?.name?.split(' ')[0] || 'Account'}
                    </span>
                    <ChevronDown size={14} color="var(--text-muted)" />
                  </button>
                ) : (
                  <button
                    onClick={onOpenAuth}
                    className="btn btn-secondary btn-sm"
                    style={{ borderRadius: 'var(--radius-full)' }}
                  >
                    <User size={16} />
                    <span>Sign In</span>
                  </button>
                )}

                {/* Account Dropdown Menu */}
                {dropdownOpen && isAuthenticated && (
                  <div
                    className="glass-panel"
                    style={{
                      position: 'absolute',
                      right: 0,
                      top: 'calc(100% + 8px)',
                      width: '220px',
                      padding: '8px',
                      zIndex: 1050,
                      boxShadow: 'var(--shadow-lg)',
                    }}
                  >
                    <div
                      style={{
                        padding: '8px 12px',
                        borderBottom: '1px solid var(--border-subtle)',
                        marginBottom: '6px',
                      }}
                    >
                      <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-main)' }}>
                        {user?.name}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                        {user?.email}
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setCurrentView('profile');
                        setDropdownOpen(false);
                      }}
                      className="btn-ghost"
                      style={{
                        width: '100%',
                        justifyContent: 'flex-start',
                        padding: '8px 12px',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '0.86rem',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                      }}
                    >
                      <Package size={16} />
                      <span>My Orders & Wishlist</span>
                    </button>

                    <button
                      onClick={() => {
                        setCurrentView('add-product');
                        setDropdownOpen(false);
                      }}
                      className="btn-ghost"
                      style={{
                        width: '100%',
                        justifyContent: 'flex-start',
                        padding: '8px 12px',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '0.86rem',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                      }}
                    >
                      <PlusCircle size={16} />
                      <span>Add New Product</span>
                    </button>

                    <div style={{ borderTop: '1px solid var(--border-subtle)', margin: '6px 0' }} />

                    <button
                      onClick={() => {
                        logout();
                        setDropdownOpen(false);
                        addToast('Signed out successfully', 'info');
                      }}
                      className="btn-ghost"
                      style={{
                        width: '100%',
                        justifyContent: 'flex-start',
                        padding: '8px 12px',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '0.86rem',
                        color: 'var(--accent-rose)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                      }}
                    >
                      <LogOut size={16} />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Category Navigation Strip */}
        <div
          style={{
            borderTop: '1px solid var(--border-subtle)',
            backgroundColor: 'var(--bg-surface)',
          }}
        >
          <div className="container">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                overflowX: 'auto',
                padding: '8px 0',
                scrollbarWidth: 'none',
              }}
            >
              {categoryItems.map((cat) => {
                const IconComponent = cat.icon;
                const isActive = selectedCategory === cat.name && currentView === 'shop';
                return (
                  <button
                    key={cat.name}
                    onClick={() => handleCategoryClick(cat.name)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '7px',
                      padding: '6px 14px',
                      borderRadius: 'var(--radius-full)',
                      border: `1px solid ${isActive ? 'transparent' : 'var(--border-subtle)'}`,
                      backgroundColor: isActive ? 'var(--primary)' : 'transparent',
                      color: isActive ? '#ffffff' : 'var(--text-body)',
                      fontWeight: isActive ? 700 : 500,
                      fontSize: '0.84rem',
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                      transition: 'all 0.2s',
                    }}
                    onMouseEnter={(e) => {
                      if (!isActive) {
                        e.currentTarget.style.backgroundColor = 'var(--bg-card-hover)';
                        e.currentTarget.style.color = 'var(--text-main)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isActive) {
                        e.currentTarget.style.backgroundColor = 'transparent';
                        e.currentTarget.style.color = 'var(--text-body)';
                      }
                    }}
                  >
                    <IconComponent size={15} color={isActive ? '#ffffff' : 'var(--primary)'} />
                    <span>{cat.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
