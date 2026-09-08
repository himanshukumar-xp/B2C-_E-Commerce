import React, { useEffect, useState } from 'react';
import {
  Sparkles,
  ArrowRight,
  TrendingUp,
  Award,
  Zap,
  Tag,
  Copy,
  Check,
} from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { useToast } from '../context/ToastContext';

const HomePage = ({ onNavigateShop, onViewProduct, onSelectCategory }) => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedCode, setCopiedCode] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [prodRes, catRes] = await Promise.all([
          fetch('http://localhost:5000/api/products/featured'),
          fetch('http://localhost:5000/api/products/categories'),
        ]);
        const prodData = await prodRes.json();
        const catData = await catRes.json();

        if (prodData.success) setFeaturedProducts(prodData.products);
        if (catData.success) setCategories(catData.categories);
      } catch (err) {
        console.error('Error fetching home data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleCopyCode = () => {
    navigator.clipboard.writeText('SAVE20');
    setCopiedCode(true);
    addToast('Coupon code SAVE20 copied to clipboard!', 'success');
    setTimeout(() => setCopiedCode(false), 3000);
  };

  return (
    <div className="animate-fade-in">
      {/* Hero Section */}
      <section
        style={{
          position: 'relative',
          padding: '80px 0 60px',
          overflow: 'hidden',
        }}
      >
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: '48px',
              alignItems: 'center',
            }}
          >
            {/* Hero Left Content */}
            <div>
              <div
                className="badge badge-primary"
                style={{
                  padding: '6px 14px',
                  marginBottom: '18px',
                  fontSize: '0.8rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <Sparkles size={14} color="var(--primary-500)" />
                NEW AUTUMN TECH & STYLE DROPS 2026
              </div>

              <h1
                style={{
                  fontSize: 'clamp(2.5rem, 5vw, 4rem)',
                  lineHeight: 1.1,
                  fontWeight: 800,
                  marginBottom: '20px',
                  letterSpacing: '-0.03em',
                }}
              >
                Next Generation <br />
                <span className="gradient-text">E-Commerce</span> Engineered for Excellence.
              </h1>

              <p
                style={{
                  fontSize: '1.1rem',
                  color: 'var(--text-muted)',
                  lineHeight: 1.7,
                  marginBottom: '32px',
                  maxWidth: '540px',
                }}
              >
                Discover precision audio gear, titanium wearables, ultra-wide OLED displays, and artisanal essentials. Zero friction, local high-speed persistence, and instant simulated checkout.
              </p>

              <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', marginBottom: '40px' }}>
                <button
                  onClick={() => onNavigateShop()}
                  className="btn btn-primary btn-lg"
                  style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  <span>Explore Catalog</span>
                  <ArrowRight size={18} />
                </button>
                <button
                  onClick={() => onSelectCategory('Gaming')}
                  className="btn btn-secondary btn-lg"
                  style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  <Zap size={18} color="var(--accent-amber)" />
                  <span>Gaming Hardware</span>
                </button>
              </div>

              {/* Trust Metrics */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: '16px',
                  paddingTop: '24px',
                  borderTop: '1px solid var(--border-subtle)',
                }}
              >
                <div>
                  <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#ffffff' }}>
                    100%
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>
                    Local Persistence
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--accent-emerald)' }}>
                    4.9★
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>
                    Customer Rating
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--accent-cyan)' }}>
                    24h
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>
                    Demo Dispatch
                  </div>
                </div>
              </div>
            </div>

            {/* Hero Right: Showcase Card */}
            <div style={{ position: 'relative' }}>
              <div
                style={{
                  position: 'absolute',
                  inset: '-10px',
                  background: 'var(--primary-gradient)',
                  borderRadius: '24px',
                  filter: 'blur(30px)',
                  opacity: 0.25,
                  zIndex: 0,
                }}
              />
              <div
                className="glass-panel"
                style={{
                  position: 'relative',
                  zIndex: 1,
                  padding: '24px',
                  borderRadius: '20px',
                  overflow: 'hidden',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                }}
              >
                <div style={{ position: 'relative', borderRadius: '14px', overflow: 'hidden', marginBottom: '20px', height: '300px' }}>
                  <img
                    src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=80"
                    alt="Aura Pro Headphones"
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      bottom: '12px',
                      left: '12px',
                      background: 'rgba(11, 15, 25, 0.85)',
                      backdropFilter: 'blur(10px)',
                      padding: '8px 14px',
                      borderRadius: '8px',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <span style={{ fontSize: '0.75rem', color: 'var(--accent-emerald)', fontWeight: 700 }}>
                      FEATURED DROP
                    </span>
                    <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#ffffff' }}>
                      Aura Pro Wireless ANC
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Special Launch Price</span>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                      <span style={{ fontSize: '1.6rem', fontWeight: 800, color: '#ffffff' }}>$249.99</span>
                      <span style={{ fontSize: '0.95rem', color: 'var(--text-dim)', textDecoration: 'line-through' }}>$299.99</span>
                    </div>
                  </div>
                  <button
                    onClick={() => onNavigateShop()}
                    className="btn btn-primary"
                    style={{ padding: '10px 20px' }}
                  >
                    View In Shop
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Promo Banner */}
      <section style={{ margin: '40px 0' }}>
        <div className="container">
          <div
            style={{
              background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.15) 0%, rgba(168, 85, 247, 0.15) 50%, rgba(236, 72, 153, 0.15) 100%)',
              border: '1px solid rgba(99, 102, 241, 0.3)',
              borderRadius: '20px',
              padding: '28px 36px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '20px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div
                style={{
                  width: '54px',
                  height: '54px',
                  borderRadius: '16px',
                  background: 'var(--primary-gradient)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Tag size={26} color="#ffffff" />
              </div>
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '4px' }}>
                  Save 20% On Your Order Today!
                </h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                  Use promo code <strong style={{ color: '#ffffff' }}>SAVE20</strong> during demo checkout for an instant 20% discount.
                </p>
              </div>
            </div>

            <button
              onClick={handleCopyCode}
              className="btn btn-secondary"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 18px',
                borderRadius: 'var(--radius-md)',
              }}
            >
              {copiedCode ? <Check size={16} color="#10b981" /> : <Copy size={16} />}
              <span>{copiedCode ? 'Copied Code!' : 'Copy Code SAVE20'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Category Grid Section */}
      <section style={{ padding: '40px 0' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '28px' }}>
            <div>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--primary-500)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Curated Collections
              </span>
              <h2 style={{ fontSize: '2rem', fontWeight: 800 }}>Browse by Category</h2>
            </div>
            <button
              onClick={() => onNavigateShop()}
              className="btn btn-secondary btn-sm"
              style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <span>View All Categories</span>
              <ArrowRight size={14} />
            </button>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
              gap: '16px',
            }}
          >
            {[
              { name: 'Electronics', count: '4+ Items', img: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=400&q=80' },
              { name: 'Audio & Sound', count: '3+ Items', img: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=400&q=80' },
              { name: 'Wearables', count: '2+ Items', img: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=400&q=80' },
              { name: 'Gaming', count: '3+ Items', img: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=400&q=80' },
              { name: 'Fashion', count: '2+ Items', img: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=400&q=80' },
              { name: 'Home & Living', count: '2+ Items', img: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=400&q=80' },
            ].map((cat) => (
              <div
                key={cat.name}
                onClick={() => onSelectCategory(cat.name)}
                className="glass-panel"
                style={{
                  position: 'relative',
                  height: '180px',
                  borderRadius: '16px',
                  overflow: 'hidden',
                  cursor: 'pointer',
                  transition: 'all var(--transition-normal)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-4px)';
                  e.currentTarget.style.borderColor = 'rgba(99, 102, 241, 0.5)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.borderColor = 'var(--border-subtle)';
                }}
              >
                <img
                  src={cat.img}
                  alt={cat.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.6)' }}
                />
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    padding: '16px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'flex-end',
                    background: 'linear-gradient(to top, rgba(11, 15, 25, 0.9) 0%, transparent 60%)',
                  }}
                >
                  <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#ffffff' }}>
                    {cat.name}
                  </h4>
                  <span style={{ fontSize: '0.75rem', color: 'var(--accent-cyan)' }}>
                    {cat.count}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products Section */}
      <section style={{ padding: '50px 0 30px' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '28px' }}>
            <div>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--accent-emerald)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Handpicked By Experts
              </span>
              <h2 style={{ fontSize: '2rem', fontWeight: 800 }}>Featured Showcase</h2>
            </div>
            <button
              onClick={() => onNavigateShop()}
              className="btn btn-secondary btn-sm"
              style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <span>Explore All Products</span>
              <ArrowRight size={14} />
            </button>
          </div>

          {loading ? (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                gap: '24px',
              }}
            >
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="skeleton" style={{ height: '340px' }} />
              ))}
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                gap: '24px',
              }}
            >
              {featuredProducts.map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  onViewDetails={onViewProduct}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default HomePage;
