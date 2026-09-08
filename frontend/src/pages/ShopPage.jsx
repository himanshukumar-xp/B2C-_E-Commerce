import React, { useState, useEffect } from 'react';
import {
  Filter,
  SlidersHorizontal,
  RotateCcw,
  Search,
  Grid,
  List,
  Check,
  Star,
  PackageOpen,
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
  const [sortBy, setSortBy] = useState('newest');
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
        if (sortBy) params.append('sort', sortBy);

        const res = await fetch(`http://localhost:5000/api/products?${params.toString()}`);
        const data = await res.json();
        if (data.success) {
          setProducts(data.products || []);
        }
      } catch (err) {
        console.error('Error fetching catalog:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCatalog();
  }, [searchQuery, selectedCategory, maxPrice, minRating, inStockOnly, sortBy]);

  const handleResetFilters = () => {
    setSelectedCategory('All');
    setSearchQuery('');
    setMaxPrice(1000);
    setMinRating(0);
    setInStockOnly(false);
    setSortBy('newest');
  };

  return (
    <div className="container animate-fade-in" style={{ padding: '40px 24px' }}>
      {/* Top Header & Breadcrumb */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
          marginBottom: '28px',
        }}
      >
        <div>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 800, marginBottom: '6px' }}>
            {selectedCategory === 'All' ? 'Complete Catalog' : `${selectedCategory} Collection`}
          </h1>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            {searchQuery ? (
              <span>
                Search results for <strong style={{ color: '#ffffff' }}>"{searchQuery}"</strong>
              </span>
            ) : (
              'Discover premium curated tech, accessories, and apparel'
            )}
          </p>
        </div>

        {/* Sort & Filter Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="form-control"
              style={{ padding: '8px 12px', fontSize: '0.85rem', width: 'auto' }}
            >
              <option value="newest">Newest Arrivals</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Customer Rating</option>
            </select>
          </div>

          <button
            onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
            className="btn btn-secondary btn-sm"
            style={{ display: 'none' }}
          >
            <Filter size={16} />
            <span>Filters</span>
          </button>
        </div>
      </div>

      {/* Main Shop Layout: Sidebar + Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '260px 1fr',
          gap: '32px',
          alignItems: 'start',
        }}
      >
        {/* Sidebar Filters */}
        <aside
          className="glass-panel"
          style={{
            padding: '24px',
            borderRadius: 'var(--radius-lg)',
            display: 'flex',
            flexDirection: 'column',
            gap: '24px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '1rem' }}>
              <SlidersHorizontal size={18} color="var(--primary-500)" />
              <span>Filters</span>
            </div>
            <button
              onClick={handleResetFilters}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--text-dim)',
                fontSize: '0.78rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
              }}
              title="Reset all filters"
            >
              <RotateCcw size={12} />
              <span>Reset</span>
            </button>
          </div>

          {/* Category Filter */}
          <div>
            <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '12px' }}>
              Category
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  style={{
                    background: selectedCategory === cat ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '8px 10px',
                    textAlign: 'left',
                    color: selectedCategory === cat ? '#ffffff' : 'var(--text-muted)',
                    fontWeight: selectedCategory === cat ? 700 : 500,
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={(e) => {
                    if (selectedCategory !== cat) e.currentTarget.style.color = '#ffffff';
                  }}
                  onMouseLeave={(e) => {
                    if (selectedCategory !== cat) e.currentTarget.style.color = 'var(--text-muted)';
                  }}
                >
                  <span>{cat}</span>
                  {selectedCategory === cat && <Check size={14} color="var(--primary-500)" />}
                </button>
              ))}
            </div>
          </div>

          {/* Price Range Slider */}
          <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>Max Price</span>
              <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--accent-emerald)' }}>
                ${maxPrice}
              </span>
            </div>
            <input
              type="range"
              min="20"
              max="1000"
              step="10"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              style={{
                width: '100%',
                accentColor: 'var(--primary-500)',
                cursor: 'pointer',
              }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-dim)', marginTop: '4px' }}>
              <span>$20</span>
              <span>$500</span>
              <span>$1000</span>
            </div>
          </div>

          {/* Minimum Rating */}
          <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '20px' }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 700, marginBottom: '10px' }}>
              Minimum Rating
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {[
                { val: 0, label: 'All Ratings' },
                { val: 4.5, label: '4.5★ & Above' },
                { val: 4.0, label: '4.0★ & Above' },
              ].map((r) => (
                <button
                  key={r.val}
                  onClick={() => setMinRating(r.val)}
                  style={{
                    background: minRating === r.val ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '7px 10px',
                    textAlign: 'left',
                    color: minRating === r.val ? '#ffffff' : 'var(--text-muted)',
                    fontSize: '0.82rem',
                    fontWeight: minRating === r.val ? 700 : 500,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <Star size={13} fill={minRating === r.val ? '#f59e0b' : 'none'} color="#f59e0b" />
                  <span>{r.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* In Stock Only Checkbox */}
          <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '20px' }}>
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                cursor: 'pointer',
                fontSize: '0.85rem',
                color: 'var(--text-main)',
                fontWeight: 600,
              }}
            >
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                style={{ width: '16px', height: '16px', accentColor: 'var(--primary-500)', cursor: 'pointer' }}
              />
              <span>In Stock Items Only</span>
            </label>
          </div>
        </aside>

        {/* Product Grid Area */}
        <section>
          {/* Active Filter Chips */}
          {(searchQuery || selectedCategory !== 'All' || maxPrice < 1000 || minRating > 0 || inStockOnly) && (
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '20px', alignItems: 'center' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>Active:</span>
              {searchQuery && (
                <span className="badge badge-primary">
                  Search: "{searchQuery}"
                </span>
              )}
              {selectedCategory !== 'All' && (
                <span className="badge badge-primary">
                  Category: {selectedCategory}
                </span>
              )}
              {maxPrice < 1000 && (
                <span className="badge badge-success">
                  Under ${maxPrice}
                </span>
              )}
              {minRating > 0 && (
                <span className="badge badge-warning">
                  {minRating}★+
                </span>
              )}
              {inStockOnly && (
                <span className="badge badge-success">
                  In Stock Only
                </span>
              )}
            </div>
          )}

          {/* Products View */}
          {loading ? (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
                gap: '24px',
              }}
            >
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="skeleton" style={{ height: '340px' }} />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div
              className="glass-panel"
              style={{
                padding: '60px 24px',
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '16px',
              }}
            >
              <div
                style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '50%',
                  background: 'rgba(255, 255, 255, 0.05)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <PackageOpen size={32} color="var(--text-dim)" />
              </div>
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '6px' }}>
                  No Products Match Your Criteria
                </h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', maxWidth: '400px', margin: '0 auto' }}>
                  Try relaxing your price range, searching for a different keyword, or resetting your filters.
                </p>
              </div>
              <button
                onClick={handleResetFilters}
                className="btn btn-primary btn-sm"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-dim)', marginBottom: '16px' }}>
                Showing <strong>{products.length}</strong> available items
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
                  gap: '24px',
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
            </>
          )}
        </section>
      </div>
    </div>
  );
};

export default ShopPage;
