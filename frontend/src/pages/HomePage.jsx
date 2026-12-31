import React, { useEffect, useState } from 'react';
import { API_BASE, apiFetch } from '../config';
import {
  Sparkles,
  ArrowRight,
  Clock,
  ShieldCheck,
  Truck,
  RotateCcw,
  CreditCard,
  Tag,
  Copy,
  Check,
  ChevronLeft,
  ChevronRight,
  Zap,
  Laptop,
  Headphones,
  Watch,
  Gamepad2,
  Shirt,
  Home,
  Flame,
  Star,
  Layers,
} from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { getAllProducts } from '../data/products';
import { useToast } from '../context/ToastContext';

const HomePage = ({ onNavigateShop, onViewProduct, onSelectCategory }) => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedCode, setCopiedCode] = useState(false);
  const [bannerIndex, setBannerIndex] = useState(0);
  const [activeTab, setActiveTab] = useState('trending'); // 'trending' | 'deals' | 'new' | 'top-rated'
  const { addToast } = useToast();

  // Real-time Countdown Timer for "Deals of the Day"
  const [timeLeft, setTimeLeft] = useState({ hours: 14, minutes: 35, seconds: 48 });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: 59, seconds: 59 };
        } else if (prev.hours > 0) {
          return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        } else {
          return { hours: 23, minutes: 59, seconds: 59 };
        }
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [prodRes, catRes] = await Promise.all([
          apiFetch(`${API_BASE}/products?limit=12`),
          apiFetch(`${API_BASE}/products/categories`),
        ]);
        const prodData = await prodRes.json();
        const catData = await catRes.json();

        if (prodData.success) {
          setFeaturedProducts(prodData.products || []);
        } else {
          setFeaturedProducts(getAllProducts());
        }
        if (catData.success) {
          setCategories(catData.categories || []);
        } else {
          setCategories(
            [...new Set(getAllProducts().map((p) => p.category))].map((name) => ({
              name,
              count: getAllProducts().filter((p) => p.category === name).length,
              image: getAllProducts().find((p) => p.category === name)?.images?.[0],
            }))
          );
        }
      } catch (err) {
        // Backend unreachable (e.g. Render asleep/suspended): show bundled catalog.
        console.error('Error fetching home data, using bundled catalog:', err);
        setFeaturedProducts(getAllProducts());
        setCategories(
          [...new Set(getAllProducts().map((p) => p.category))].map((name) => ({
            name,
            count: getAllProducts().filter((p) => p.category === name).length,
            image: getAllProducts().find((p) => p.category === name)?.images?.[0],
          }))
        );
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const banners = [
    {
      title: 'Headphones with noise cancellation',
      subtitle: 'Wireless headphones with 45-hour battery, Bluetooth 5.3 and a 3.5mm aux cable in the box.',
      badge: 'Audio',
      btnText: 'Shop audio',
      category: 'Audio & Sound',
      bgGradient: '#1e3a5f',
      img: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
      price: '$299.99',
    },
    {
      title: 'Gaming keyboards, mice and monitors',
      subtitle: 'Mechanical keyboards, high-DPI gaming mice and monitors from the brands we stock.',
      badge: 'Gaming',
      btnText: 'Shop gaming',
      category: 'Gaming',
      bgGradient: '#7f1d1d',
      img: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80',
      price: '$189.99',
    },
    {
      title: 'Smart watches and wearables',
      subtitle: 'Smart watches with heart-rate tracking, GPS and water resistance. Battery life depends on the model.',
      badge: 'Wearables',
      btnText: 'Shop wearables',
      category: 'Wearables',
      bgGradient: '#134e4a',
      img: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
      price: '$349.99',
    },
  ];

  const handleCopyCode = () => {
    navigator.clipboard.writeText('SAVE20');
    setCopiedCode(true);
    addToast('Coupon code SAVE20 copied! Use at checkout for 20% off.', 'success');
    setTimeout(() => setCopiedCode(false), 3000);
  };

  const pad = (n) => String(n).padStart(2, '0');

  // Filter products by tab
  const getTabProducts = () => {
    if (activeTab === 'deals') {
      return featuredProducts.filter((p) => p.discountPrice && p.discountPrice < p.price);
    }
    if (activeTab === 'new') {
      return [...featuredProducts].reverse();
    }
    if (activeTab === 'top-rated') {
      return [...featuredProducts].sort((a, b) => (b.rating || 0) - (a.rating || 0));
    }
    return featuredProducts;
  };

  const displayedProducts = getTabProducts();

  const categoryIcons = {
    'Electronics': Laptop,
    'Audio & Sound': Headphones,
    'Wearables': Watch,
    'Gaming': Gamepad2,
    'Fashion': Shirt,
    'Home & Living': Home,
  };

  return (
    <div className="animate-fade-in" style={{ padding: '24px 0 60px' }}>
      <div className="container">
        {/* Hero banner carousel */}
        <section style={{ position: 'relative', marginBottom: '32px' }}>
          <div
            style={{
              background: banners[bannerIndex].bgGradient,
              borderRadius: 'var(--radius-xl)',
              overflow: 'hidden',
              minHeight: '380px',
              display: 'flex',
              alignItems: 'center',
              position: 'relative',
              boxShadow: 'var(--shadow-sm)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
            }}
          >
            <div
              className="hero-content"
              style={{
                padding: '44px',
                zIndex: 2,
                maxWidth: '640px',
                color: '#ffffff',
              }}
            >
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  backgroundColor: 'rgba(255, 255, 255, 0.2)',
                  color: '#ffffff',
                  fontSize: '0.74rem',
                  fontWeight: 800,
                  letterSpacing: '0.08em',
                  padding: '4px 12px',
                  borderRadius: 'var(--radius-full)',
                  marginBottom: '16px',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                }}
              >
                {banners[bannerIndex].badge}
              </span>

              <h1
                style={{
                  fontSize: 'clamp(2rem, 3.5vw, 2.8rem)',
                  fontWeight: 700,
                  color: '#ffffff',
                  lineHeight: 1.15,
                  marginBottom: '16px',
                  letterSpacing: '-0.02em',
                }}
              >
                {banners[bannerIndex].title}
              </h1>

              <p
                style={{
                  fontSize: '1.02rem',
                  color: 'rgba(255, 255, 255, 0.9)',
                  marginBottom: '26px',
                  lineHeight: 1.55,
                  fontWeight: 400,
                }}
              >
                {banners[bannerIndex].subtitle}
              </p>

              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
                <button
                  onClick={() => onSelectCategory(banners[bannerIndex].category)}
                  className="btn btn-buy-now btn-lg"
                  style={{ borderRadius: 'var(--radius-full)' }}
                >
                  <span>{banners[bannerIndex].btnText}</span>
                  <ArrowRight size={18} />
                </button>

                <button
                  onClick={onNavigateShop}
                  className="btn btn-secondary btn-lg"
                  style={{
                    borderRadius: 'var(--radius-full)',
                    backgroundColor: 'rgba(255, 255, 255, 0.15)',
                    color: '#ffffff',
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                  }}
                >
                  <span>Browse all products</span>
                </button>
              </div>
            </div>

            {/* Showcase image */}
            <div
              style={{
                position: 'absolute',
                right: '40px',
                top: '50%',
                transform: 'translateY(-50%)',
                width: '380px',
                height: '320px',
                display: 'none',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 2,
              }}
              className="d-lg-flex"
            >
              <img
                src={banners[bannerIndex].img}
                alt="Showcase"
                style={{
                  maxWidth: '100%',
                  maxHeight: '100%',
                  objectFit: 'contain',
                }}
              />
            </div>

            {/* Carousel Navigation Arrows */}
            <button
              onClick={() => setBannerIndex((prev) => (prev === 0 ? banners.length - 1 : prev - 1))}
              style={{
                position: 'absolute',
                left: '16px',
                top: '50%',
                transform: 'translateY(-50%)',
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                backgroundColor: 'rgba(0, 0, 0, 0.35)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                zIndex: 4,
                transition: 'all 0.2s',
              }}
            >
              <ChevronLeft size={22} />
            </button>

            <button
              onClick={() => setBannerIndex((prev) => (prev === banners.length - 1 ? 0 : prev + 1))}
              style={{
                position: 'absolute',
                right: '16px',
                top: '50%',
                transform: 'translateY(-50%)',
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                backgroundColor: 'rgba(0, 0, 0, 0.35)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                zIndex: 4,
                transition: 'all 0.2s',
              }}
            >
              <ChevronRight size={22} />
            </button>

            {/* Slide Indicator Dots */}
            <div
              style={{
                position: 'absolute',
                bottom: '16px',
                left: '50%',
                transform: 'translateX(-50%)',
                display: 'flex',
                gap: '8px',
                zIndex: 4,
              }}
            >
              {banners.map((_, i) => (
                <div
                  key={i}
                  onClick={() => setBannerIndex(i)}
                  style={{
                    width: bannerIndex === i ? '28px' : '8px',
                    height: '8px',
                    borderRadius: '4px',
                    backgroundColor: bannerIndex === i ? '#ffffff' : 'rgba(255, 255, 255, 0.4)',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                  }}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Deals of the day strip */}
        <section
          className="glass-card"
          style={{
            padding: '20px 24px',
            marginBottom: '36px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '16px',
            background: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '8px',
                background: '#ea580c',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff',
              }}
            >
              <Flame size={24} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span
                  style={{
                    fontSize: '0.74rem',
                    fontWeight: 800,
                    letterSpacing: '0.06em',
                    color: 'var(--accent-orange)',
                    textTransform: 'uppercase',
                  }}
                >
                  Limited time
                </span>
              </div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                Deals of the day
              </h2>
            </div>
          </div>

          {/* Countdown */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-muted)' }}>
              Ends In:
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              {[
                { label: 'HR', val: pad(timeLeft.hours) },
                { label: 'MIN', val: pad(timeLeft.minutes) },
                { label: 'SEC', val: pad(timeLeft.seconds) },
              ].map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    backgroundColor: 'var(--bg-surface-elevated)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '6px 10px',
                    textAlign: 'center',
                    minWidth: '46px',
                    boxShadow: 'var(--shadow-xs)',
                  }}
                >
                  <div
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '1.1rem',
                      fontWeight: 800,
                      color: 'var(--text-main)',
                      lineHeight: 1,
                    }}
                  >
                    {item.val}
                  </div>
                  <div style={{ fontSize: '0.62rem', fontWeight: 700, color: 'var(--text-dim)', marginTop: '2px' }}>
                    {item.label}
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => {
                setActiveTab('deals');
                const el = document.getElementById('catalog-tabs');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className="btn btn-primary btn-sm"
              style={{ borderRadius: 'var(--radius-full)' }}
            >
              View Deals
            </button>
          </div>
        </section>

        {/* Categories */}
        <section style={{ marginBottom: '44px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '20px',
            }}
          >
            <div>
              <span style={{ fontSize: '0.74rem', fontWeight: 800, color: 'var(--primary)', letterSpacing: '0.06em' }}>
                Categories
              </span>
              <h2 style={{ fontSize: '1.6rem', fontWeight: 700 }}>Shop by category</h2>
            </div>
            <button
              onClick={onNavigateShop}
              className="btn btn-secondary btn-sm"
              style={{ borderRadius: 'var(--radius-full)' }}
            >
              View All Categories &rarr;
            </button>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '16px',
            }}
          >
            {[
              { name: 'Electronics', icon: Laptop, color: '#2563eb' },
              { name: 'Audio & Sound', icon: Headphones, color: '#db2777' },
              { name: 'Wearables', icon: Watch, color: '#059669' },
              { name: 'Gaming', icon: Gamepad2, color: '#7c3aed' },
              { name: 'Fashion', icon: Shirt, color: '#d97706' },
              { name: 'Home & Living', icon: Home, color: '#0891b2' },
            ].map((cat) => {
              const IconComp = cat.icon;
              return (
                <div
                  key={cat.name}
                  onClick={() => onSelectCategory(cat.name)}
                  className="glass-card"
                  style={{
                    padding: '24px 18px',
                    textAlign: 'center',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '12px',
                    borderRadius: 'var(--radius-lg)',
                  }}
                >
                  <div
                    style={{
                      width: '56px',
                      height: '56px',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: 'var(--bg-subtle)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: cat.color,
                      transition: 'transform 0.3s',
                    }}
                  >
                    <IconComp size={28} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>
                      {cat.name}
                    </h3>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Featured products */}
        <section id="catalog-tabs" style={{ marginBottom: '48px' }}>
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
              <h2 style={{ fontSize: '1.6rem', fontWeight: 700 }}>Featured products</h2>
            </div>

            {/* Tabs */}
            <div
              className="glass-panel"
              style={{
                display: 'flex',
                padding: '4px',
                borderRadius: 'var(--radius-full)',
                gap: '4px',
              }}
            >
              {[
                { id: 'trending', label: 'Popular', icon: Flame },
                { id: 'deals', label: 'Deals', icon: Zap },
                { id: 'new', label: 'New arrivals', icon: Sparkles },
                { id: 'top-rated', label: 'Top rated', icon: Star },
              ].map((tab) => {
                const TabIcon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '7px 16px',
                      borderRadius: 'var(--radius-full)',
                      border: 'none',
                      backgroundColor: isActive ? 'var(--primary)' : 'transparent',
                      color: isActive ? '#ffffff' : 'var(--text-body)',
                      fontWeight: isActive ? 700 : 500,
                      fontSize: '0.84rem',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                    }}
                  >
                    <TabIcon size={14} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Products Grid */}
          {loading ? (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 260px), 1fr))',
                gap: '20px',
              }}
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <div
                  key={i}
                  className="skeleton"
                  style={{ height: '380px', borderRadius: 'var(--radius-lg)' }}
                />
              ))}
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 260px), 1fr))',
                gap: '20px',
              }}
            >
              {displayedProducts.slice(0, 8).map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  onViewDetails={onViewProduct}
                />
              ))}
            </div>
          )}

          <div style={{ textAlign: 'center', marginTop: '36px' }}>
            <button
              onClick={onNavigateShop}
              className="btn btn-secondary btn-lg"
              style={{ borderRadius: 'var(--radius-full)', padding: '12px 36px' }}
            >
              <span>View all products</span>
              <ArrowRight size={18} />
            </button>
          </div>
        </section>

        {/* Coupon banner */}
        <section
          className="glass-card"
          style={{
            padding: '36px 32px',
            borderRadius: 'var(--radius-xl)',
            background: 'var(--bg-subtle)',
            border: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '24px',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div style={{ maxWidth: '580px', zIndex: 2 }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                color: 'var(--primary)',
                fontWeight: 800,
                fontSize: '0.78rem',
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                marginBottom: '8px',
              }}
            >
              <Tag size={14} /> Coupon code
            </span>
            <h2 style={{ fontSize: '1.8rem', fontWeight: 700, marginBottom: '10px' }}>
              Get 20% off your cart
            </h2>
            <p style={{ color: 'var(--text-body)', fontSize: '0.96rem', lineHeight: 1.5 }}>
              Use code SAVE20 at checkout for 20% off your order.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', zIndex: 2 }}>
            <div
              style={{
                backgroundColor: 'var(--bg-card)',
                border: '2px dashed var(--primary)',
                borderRadius: 'var(--radius-md)',
                padding: '10px 18px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
              }}
            >
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '1.25rem',
                  fontWeight: 900,
                  letterSpacing: '0.08em',
                  color: 'var(--primary)',
                }}
              >
                SAVE20
              </span>
              <button
                onClick={handleCopyCode}
                className="btn btn-primary btn-sm"
                style={{ borderRadius: 'var(--radius-sm)' }}
              >
                {copiedCode ? <Check size={14} /> : <Copy size={14} />}
                <span>{copiedCode ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default HomePage;
