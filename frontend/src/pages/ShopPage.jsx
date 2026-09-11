import React, { useState, useEffect } from 'react';
import {
  Filter,
  SlidersHorizontal,
  RotateCcw,
  Search,
  Star,
  PackageOpen,
  Check,
  X,
  ChevronRight,
} from 'lucide-react';
import ProductCard from '../components/ProductCard';

const ShopPage = ({
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  onViewProduct,
}) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [maxPrice, setMaxPrice] = useState(1000);
  const [minRating, setMinRating] = useState(0);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [minDiscount, setMinDiscount] = useState(0);
  const [assuredOnly, setAssuredOnly] = useState(false);
  const [sortBy, setSortBy] = useState('newest'); // 'popularity' | 'price-asc' | 'price-desc' | 'newest' | 'rating'

  const categories = [
    'All',
    'Electronics',
    'Audio & Sound',
    'Wearables',
    'Gaming',
    'Fashion',
    'Home & Living',
  ];

  // Fetch products with all filters applied
  useEffect(() => {
    const fetchCatalog = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (searchQuery && searchQuery.trim() !== '') params.append('keyword', searchQuery.trim());
        if (selectedCategory && selectedCategory !== 'All') params.append('category', selectedCategory);
        if (maxPrice < 1000) params.append('maxPrice', maxPrice);
        if (minRating > 0) params.append('rating', minRating);
        if (inStockOnly) params.append('inStock', 'true');
        if (sortBy) params.append('sort', sortBy === 'popularity' ? 'rating' : sortBy);

        const res = await fetch(`http://localhost:5000/api/products?${params.toString()}`);
        const data = await res.json();
        if (data.success) {
          let list = data.products || [];

          // Frontend Flipkart filters for discount percentage & assured
          if (minDiscount > 0) {
            list = list.filter((p) => {
              if (!p.discountPrice || p.discountPrice >= p.price) return false;
              const disc = Math.round(((p.price - p.discountPrice) / p.price) * 100);
              return disc >= minDiscount;
            });
          }

          if (assuredOnly) {
            // Assured products: rated >= 4.0 and in stock
            list = list.filter((p) => (p.rating || 4.5) >= 4.0 && p.stock > 0);
          }

          setProducts(list);
        }
      } catch (err) {
        console.error('Error fetching catalog:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCatalog();
  }, [searchQuery, selectedCategory, maxPrice, minRating, inStockOnly, sortBy, minDiscount, assuredOnly]);

  const handleResetFilters = () => {
    setSelectedCategory('All');
    setSearchQuery('');
    setMaxPrice(1000);
    setMinRating(0);
    setInStockOnly(false);
    setMinDiscount(0);
    setAssuredOnly(false);
    setSortBy('newest');
  };

  const hasActiveFilters =
    searchQuery ||
    selectedCategory !== 'All' ||
    maxPrice < 1000 ||
    minRating > 0 ||
    inStockOnly ||
    minDiscount > 0 ||
    assuredOnly;

  return (
    <div style={{ backgroundColor: '#f1f2f4', minHeight: '85vh', padding: '16px 0 40px' }}>
      <div className="container">
        {/* Flipkart Desktop 2-Column Layout */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '270px 1fr',
            gap: '14px',
            alignItems: 'start',
          }}
        >
          {/* Left Sidebar Filters (Flipkart Style) */}
          <aside
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '4px',
              border: '1px solid #e5e7eb',
              boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
              position: 'sticky',
              top: '120px',
            }}
          >
            {/* Header with Clear All */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '16px 18px',
                borderBottom: '1px solid #f1f5f9',
              }}
            >
              <span style={{ fontSize: '1.05rem', fontWeight: 800, color: '#212121' }}>
                Filters
              </span>
              {hasActiveFilters && (
                <button
                  onClick={handleResetFilters}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#2874f0',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    textTransform: 'uppercase',
                  }}
                >
                  CLEAR ALL
                </button>
              )}
            </div>

            {/* Category Filter */}
            <div style={{ padding: '14px 18px', borderBottom: '1px solid #f1f5f9' }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#878787', textTransform: 'uppercase', marginBottom: '10px', letterSpacing: '0.04em' }}>
                CATEGORIES
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {categories.map((cat) => {
                  const isSelected = selectedCategory === cat;
                  return (
                    <div
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      style={{
                        padding: '6px 8px',
                        borderRadius: '3px',
                        cursor: 'pointer',
                        fontSize: '0.86rem',
                        fontWeight: isSelected ? 700 : 500,
                        color: isSelected ? '#2874f0' : '#212121',
                        backgroundColor: isSelected ? '#eff6ff' : 'transparent',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <span>{cat}</span>
                      {isSelected && <Check size={14} color="#2874f0" />}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Nexus Assured Filter Toggle */}
            <div style={{ padding: '14px 18px', borderBottom: '1px solid #f1f5f9' }}>
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  checked={assuredOnly}
                  onChange={(e) => setAssuredOnly(e.target.checked)}
                  style={{ width: '16px', height: '16px', accentColor: '#2874f0', cursor: 'pointer' }}
                />
                <div className="assured-badge" style={{ fontSize: '0.75rem', padding: '3px 8px' }}>
                  <span>Nexus</span>
                  <span className="star-icon">✦</span>
                  <span>Assured</span>
                </div>
              </label>
            </div>

            {/* Price Slider */}
            <div style={{ padding: '14px 18px', borderBottom: '1px solid #f1f5f9' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#878787', textTransform: 'uppercase' }}>
                  PRICE
                </span>
                <span style={{ fontSize: '0.86rem', fontWeight: 700, color: '#2874f0' }}>
                  Under ${maxPrice}
                </span>
              </div>
              <input
                type="range"
                min="20"
                max="1000"
                step="10"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                style={{ width: '100%', accentColor: '#2874f0', cursor: 'pointer' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem', color: '#878787', marginTop: '4px' }}>
                <span>$20</span>
                <span>$500</span>
                <span>$1000+</span>
              </div>
            </div>

            {/* Customer Ratings Filter */}
            <div style={{ padding: '14px 18px', borderBottom: '1px solid #f1f5f9' }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#878787', textTransform: 'uppercase', marginBottom: '10px' }}>
                CUSTOMER RATINGS
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {[
                  { val: 4.5, label: '4.5★ & above' },
                  { val: 4.0, label: '4.0★ & above' },
                  { val: 0, label: 'All Ratings' },
                ].map((r) => (
                  <label
                    key={r.val}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      cursor: 'pointer',
                      fontSize: '0.85rem',
                      color: minRating === r.val ? '#2874f0' : '#212121',
                      fontWeight: minRating === r.val ? 700 : 500,
                    }}
                  >
                    <input
                      type="radio"
                      name="ratingFilter"
                      checked={minRating === r.val}
                      onChange={() => setMinRating(r.val)}
                      style={{ accentColor: '#2874f0' }}
                    />
                    <span>{r.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Discount Filter */}
            <div style={{ padding: '14px 18px', borderBottom: '1px solid #f1f5f9' }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#878787', textTransform: 'uppercase', marginBottom: '10px' }}>
                DISCOUNT
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {[
                  { val: 50, label: '50% or more' },
                  { val: 40, label: '40% or more' },
                  { val: 20, label: '20% or more' },
                  { val: 0, label: 'All Discounts' },
                ].map((d) => (
                  <label
                    key={d.val}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      cursor: 'pointer',
                      fontSize: '0.85rem',
                      color: minDiscount === d.val ? '#2874f0' : '#212121',
                      fontWeight: minDiscount === d.val ? 700 : 500,
                    }}
                  >
                    <input
                      type="radio"
                      name="discountFilter"
                      checked={minDiscount === d.val}
                      onChange={() => setMinDiscount(d.val)}
                      style={{ accentColor: '#2874f0' }}
                    />
                    <span>{d.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Availability Filter */}
            <div style={{ padding: '14px 18px' }}>
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  color: '#212121',
                }}
              >
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  style={{ width: '16px', height: '16px', accentColor: '#2874f0' }}
                />
                <span>In Stock Only</span>
              </label>
            </div>
          </aside>

          {/* Right Product Grid Area (Flipkart Style) */}
          <main>
            {/* Header & Sort Tab Bar */}
            <div
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '4px',
                border: '1px solid #e5e7eb',
                boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                padding: '16px 20px',
                marginBottom: '14px',
              }}
            >
              {/* Breadcrumb & Results Count */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '0.78rem',
                  color: '#878787',
                  marginBottom: '8px',
                }}
              >
                <span>Home</span>
                <ChevronRight size={12} />
                <span>Catalog</span>
                <ChevronRight size={12} />
                <span style={{ color: '#212121', fontWeight: 600 }}>{selectedCategory}</span>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '12px',
                  marginBottom: '12px',
                }}
              >
                <div>
                  <h1 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#212121' }}>
                    {searchQuery ? `Search results for "${searchQuery}"` : `${selectedCategory} Store`}
                  </h1>
                  <span style={{ fontSize: '0.8rem', color: '#878787' }}>
                    (Showing {products.length} products)
                  </span>
                </div>
              </div>

              {/* Flipkart Sort Tabs Bar */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '20px',
                  borderTop: '1px solid #f1f5f9',
                  paddingTop: '12px',
                  overflowX: 'auto',
                  fontSize: '0.88rem',
                }}
              >
                <span style={{ fontWeight: 700, color: '#212121', whiteSpace: 'nowrap' }}>
                  Sort By:
                </span>
                {[
                  { id: 'popularity', label: 'Popularity' },
                  { id: 'price-asc', label: 'Price -- Low to High' },
                  { id: 'price-desc', label: 'Price -- High to Low' },
                  { id: 'newest', label: 'Newest First' },
                  { id: 'rating', label: 'Customer Rating' },
                ].map((tab) => {
                  const isActive = sortBy === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setSortBy(tab.id)}
                      style={{
                        background: 'none',
                        border: 'none',
                        borderBottom: isActive ? '2px solid #2874f0' : '2px solid transparent',
                        color: isActive ? '#2874f0' : '#475569',
                        fontWeight: isActive ? 700 : 500,
                        paddingBottom: '6px',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                        transition: 'color 0.15s ease',
                      }}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Active Filter Chips */}
              {hasActiveFilters && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    flexWrap: 'wrap',
                    marginTop: '12px',
                    paddingTop: '10px',
                    borderTop: '1px solid #f1f5f9',
                  }}
                >
                  <span style={{ fontSize: '0.78rem', color: '#878787', fontWeight: 600 }}>Active Filters:</span>
                  {selectedCategory !== 'All' && (
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        backgroundColor: '#eff6ff',
                        color: '#2874f0',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        padding: '3px 8px',
                        borderRadius: '3px',
                      }}
                    >
                      {selectedCategory}
                      <X size={13} style={{ cursor: 'pointer' }} onClick={() => setSelectedCategory('All')} />
                    </span>
                  )}
                  {maxPrice < 1000 && (
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        backgroundColor: '#f1f5f9',
                        color: '#334155',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        padding: '3px 8px',
                        borderRadius: '3px',
                      }}
                    >
                      Under ${maxPrice}
                      <X size={13} style={{ cursor: 'pointer' }} onClick={() => setMaxPrice(1000)} />
                    </span>
                  )}
                  {assuredOnly && (
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        backgroundColor: '#eff6ff',
                        color: '#2874f0',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        padding: '3px 8px',
                        borderRadius: '3px',
                      }}
                    >
                      Nexus Assured
                      <X size={13} style={{ cursor: 'pointer' }} onClick={() => setAssuredOnly(false)} />
                    </span>
                  )}
                  {minDiscount > 0 && (
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        backgroundColor: '#f0fdf4',
                        color: '#16a34a',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        padding: '3px 8px',
                        borderRadius: '3px',
                      }}
                    >
                      {minDiscount}%+ Off
                      <X size={13} style={{ cursor: 'pointer' }} onClick={() => setMinDiscount(0)} />
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Products Grid */}
            {loading ? (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
                  gap: '14px',
                }}
              >
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="skeleton" style={{ height: '360px' }} />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div
                style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '4px',
                  border: '1px solid #e5e7eb',
                  padding: '60px 24px',
                  textAlign: 'center',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                }}
              >
                <div
                  style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '50%',
                    backgroundColor: '#f1f5f9',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 16px',
                  }}
                >
                  <PackageOpen size={32} color="#64748b" />
                </div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#212121', marginBottom: '6px' }}>
                  No Products Found
                </h3>
                <p style={{ fontSize: '0.88rem', color: '#64748b', maxWidth: '400px', margin: '0 auto 20px' }}>
                  Your search or filters didn't return any matching items. Try resetting your price or category filters.
                </p>
                <button
                  onClick={handleResetFilters}
                  className="btn btn-primary btn-sm"
                  style={{ borderRadius: '2px', fontWeight: 700 }}
                >
                  RESET ALL FILTERS
                </button>
              </div>
            ) : (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
                  gap: '14px',
                }}
              >
                {products.map((product) => (
                  <ProductCard
                    key={product._id}
                    product={product}
                    onViewDetails={onViewProduct}
                  />
                ))}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default ShopPage;
