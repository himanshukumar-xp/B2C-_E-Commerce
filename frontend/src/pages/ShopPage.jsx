import React, { useState, useEffect } from 'react';
import { API_BASE, apiFetch } from '../config';
import { getAllProducts } from '../data/products';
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
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const categories = [
    'All',
    'Electronics',
    'Audio & Sound',
    'Wearables',
    'Gaming',
    'Fashion',
    'Home & Living',
  ];

  // Same filtering/sorting applied to the bundled catalog when the API is unreachable.
  const applyLocalFilters = () => {
    let list = [...getAllProducts()];
    const q = (searchQuery || '').trim().toLowerCase();
    if (q) {
      list = list.filter((p) => [p.title, p.brand, p.description, p.category].join(' ').toLowerCase().includes(q));
    }
    if (selectedCategory && selectedCategory !== 'All') {
      list = list.filter((p) => p.category?.toLowerCase() === selectedCategory.toLowerCase());
    }
    if (maxPrice < 1000) list = list.filter((p) => p.price <= maxPrice);
    if (minRating > 0) list = list.filter((p) => p.rating >= minRating);
    if (inStockOnly) list = list.filter((p) => p.stock > 0);
    if (minDiscount > 0) {
      list = list.filter((p) => {
        if (!p.discountPrice || p.discountPrice >= p.price) return false;
        return Math.round(((p.price - p.discountPrice) / p.price) * 100) >= minDiscount;
      });
    }
    if (assuredOnly) list = list.filter((p) => (p.rating || 4.5) >= 4.0 && p.stock > 0);
    if (sortBy === 'price-asc') list.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price-desc') list.sort((a, b) => b.price - a.price);
    else if (sortBy === 'rating' || sortBy === 'popularity') list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    else list.reverse();
    return list;
  };

  // Fetch products with all filters applied
  useEffect(() => {
    let cancelled = false;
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

        const res = await apiFetch(`${API_BASE}/products?${params.toString()}`);
        const data = await res.json();
        if (data.success) {
          let list = data.products || [];

          // Filters for discount percentage & assured
          if (minDiscount > 0) {
            list = list.filter((p) => {
              if (!p.discountPrice || p.discountPrice >= p.price) return false;
              const disc = Math.round(((p.price - p.discountPrice) / p.price) * 100);
              return disc >= minDiscount;
            });
          }

          if (assuredOnly) {
            list = list.filter((p) => (p.rating || 4.5) >= 4.0 && p.stock > 0);
          }

          if (!cancelled) setProducts(list);
        } else {
          if (!cancelled) setProducts(applyLocalFilters());
        }
      } catch (err) {
        // Backend unreachable (e.g. Render asleep/suspended): use bundled catalog.
        console.error('Error fetching catalog, using bundled catalog:', err);
        if (!cancelled) setProducts(applyLocalFilters());
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchCatalog();
    return () => {
      cancelled = true;
    };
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
    <div className="animate-fade-in" style={{ padding: '24px 0 60px' }}>
      <div className="container">
        {/* Top Header & Breadcrumb Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '16px',
            marginBottom: '24px',
          }}
        >
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '0.82rem',
                color: 'var(--text-dim)',
                marginBottom: '4px',
              }}
            >
              <span>Catalog</span>
              <span>/</span>
              <span style={{ color: 'var(--primary)', fontWeight: 600 }}>{selectedCategory}</span>
              {searchQuery && (
                <>
                  <span>/</span>
                  <span>Results for "{searchQuery}"</span>
                </>
              )}
            </div>
            <h1 style={{ fontSize: '1.8rem', fontWeight: 900 }}>
              {selectedCategory === 'All' ? 'All Products' : selectedCategory}
              <span
                style={{
                  fontSize: '0.94rem',
                  fontWeight: 600,
                  color: 'var(--text-dim)',
                  marginLeft: '12px',
                }}
              >
                ({products.length} {products.length === 1 ? 'item' : 'items'})
              </span>
            </h1>
          </div>

          {/* Sort & Mobile Filter Toggle */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              className="glass-panel"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 14px',
                borderRadius: 'var(--radius-md)',
              }}
            >
              <span style={{ fontSize: '0.82rem', color: 'var(--text-dim)', fontWeight: 600 }}>Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-main)',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  outline: 'none',
                  cursor: 'pointer',
                }}
              >
                <option value="newest" style={{ background: 'var(--bg-card)' }}>Newest Arrivals</option>
                <option value="popularity" style={{ background: 'var(--bg-card)' }}>Customer Popularity</option>
                <option value="price-asc" style={{ background: 'var(--bg-card)' }}>Price: Low to High</option>
                <option value="price-desc" style={{ background: 'var(--bg-card)' }}>Price: High to Low</option>
                <option value="rating" style={{ background: 'var(--bg-card)' }}>Highest Rated</option>
              </select>
            </div>

            {hasActiveFilters && (
              <button
                onClick={handleResetFilters}
                className="btn btn-secondary btn-sm"
                style={{ borderRadius: 'var(--radius-md)', gap: '6px' }}
              >
                <RotateCcw size={14} />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Main Content: Sidebar + Products Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '270px 1fr',
            gap: '28px',
            alignItems: 'start',
          }}
        >
          {/* Filters Sidebar */}
          <aside
            className="glass-panel"
            style={{
              padding: '22px',
              borderRadius: 'var(--radius-xl)',
              position: 'sticky',
              top: '130px',
              display: 'flex',
              flexDirection: 'column',
              gap: '24px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <SlidersHorizontal size={18} color="var(--primary)" />
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Filters</h3>
              </div>
              {hasActiveFilters && (
                <button
                  onClick={handleResetFilters}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--primary)',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    padding: 0,
                  }}
                >
                  Clear All
                </button>
              )}
            </div>

            {/* Category Filter */}
            <div>
              <div style={{ fontSize: '0.84rem', fontWeight: 700, marginBottom: '12px', color: 'var(--text-main)' }}>
                Category
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {categories.map((cat) => {
                  const isSelected = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '7px 10px',
                        borderRadius: 'var(--radius-sm)',
                        border: 'none',
                        backgroundColor: isSelected ? 'rgba(99, 102, 241, 0.12)' : 'transparent',
                        color: isSelected ? 'var(--primary)' : 'var(--text-body)',
                        fontWeight: isSelected ? 700 : 500,
                        fontSize: '0.86rem',
                        cursor: 'pointer',
                        textAlign: 'left',
                        transition: 'all 0.15s',
                      }}
                    >
                      <span>{cat}</span>
                      {isSelected && <Check size={14} />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Price Range Slider */}
            <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '18px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                <span style={{ fontSize: '0.84rem', fontWeight: 700 }}>Max Price</span>
                <span style={{ fontSize: '0.84rem', fontWeight: 800, color: 'var(--primary)', fontFamily: 'var(--font-mono)' }}>
                  ${maxPrice}
                </span>
              </div>
              <input
                type="range"
                min="20"
                max="1000"
                step="20"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                style={{
                  width: '100%',
                  accentColor: 'var(--primary)',
                  cursor: 'pointer',
                }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-dim)', marginTop: '4px' }}>
                <span>$20</span>
                <span>$500</span>
                <span>$1000+</span>
              </div>
            </div>

            {/* Minimum Star Rating */}
            <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '18px' }}>
              <div style={{ fontSize: '0.84rem', fontWeight: 700, marginBottom: '10px' }}>
                Minimum Rating
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {[4, 3, 2].map((r) => (
                  <button
                    key={r}
                    onClick={() => setMinRating(minRating === r ? 0 : r)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '6px 10px',
                      borderRadius: 'var(--radius-sm)',
                      border: `1px solid ${minRating === r ? 'var(--primary)' : 'var(--border-subtle)'}`,
                      backgroundColor: minRating === r ? 'rgba(99, 102, 241, 0.12)' : 'transparent',
                      cursor: 'pointer',
                      fontSize: '0.82rem',
                      color: 'var(--text-main)',
                      fontWeight: minRating === r ? 700 : 500,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
                      {[...Array(r)].map((_, i) => (
                        <Star key={i} size={12} fill="#f59e0b" color="#f59e0b" />
                      ))}
                    </div>
                    <span>{r} Stars & Above</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Minimum Discount Filter */}
            <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '18px' }}>
              <div style={{ fontSize: '0.84rem', fontWeight: 700, marginBottom: '10px' }}>
                Discount Deals
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {[10, 20, 30, 40].map((disc) => (
                  <button
                    key={disc}
                    onClick={() => setMinDiscount(minDiscount === disc ? 0 : disc)}
                    style={{
                      padding: '4px 10px',
                      borderRadius: 'var(--radius-full)',
                      border: `1px solid ${minDiscount === disc ? 'var(--accent-rose)' : 'var(--border-subtle)'}`,
                      backgroundColor: minDiscount === disc ? 'rgba(244, 63, 94, 0.12)' : 'transparent',
                      color: minDiscount === disc ? 'var(--accent-rose)' : 'var(--text-body)',
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    {disc}%+ OFF
                  </button>
                ))}
              </div>
            </div>

            {/* Assured & Stock Toggles */}
            <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '18px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', userSelect: 'none' }}>
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  style={{ accentColor: 'var(--primary)', width: '16px', height: '16px' }}
                />
                <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-main)' }}>
                  In Stock Only
                </span>
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', userSelect: 'none' }}>
                <input
                  type="checkbox"
                  checked={assuredOnly}
                  onChange={(e) => setAssuredOnly(e.target.checked)}
                  style={{ accentColor: 'var(--primary)', width: '16px', height: '16px' }}
                />
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span className="assured-badge" style={{ padding: '2px 7px', fontSize: '0.66rem' }}>
                    Checked
                  </span>
                  <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-main)' }}>
                    Well-rated &amp; in stock
                  </span>
                </div>
              </label>
            </div>
          </aside>

          {/* Products Grid Column */}
          <div>
            {loading ? (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
                  gap: '20px',
                }}
              >
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div
                    key={i}
                    className="skeleton"
                    style={{ height: '360px', borderRadius: 'var(--radius-lg)' }}
                  />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div
                className="glass-panel"
                style={{
                  textAlign: 'center',
                  padding: '60px 24px',
                  borderRadius: 'var(--radius-xl)',
                }}
              >
                <PackageOpen size={48} color="var(--text-dim)" style={{ marginBottom: '16px' }} />
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '8px' }}>
                  No Products Found
                </h3>
                <p style={{ color: 'var(--text-body)', fontSize: '0.92rem', marginBottom: '20px', maxWidth: '400px', margin: '0 auto 20px' }}>
                  We couldn't find any products matching your active filters or search terms. Try clearing some filters.
                </p>
                <button
                  onClick={handleResetFilters}
                  className="btn btn-primary"
                  style={{ borderRadius: 'var(--radius-full)' }}
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
                  gap: '20px',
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
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShopPage;
