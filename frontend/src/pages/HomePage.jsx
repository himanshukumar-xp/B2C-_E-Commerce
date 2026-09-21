import React, { useEffect, useState } from 'react';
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
          fetch('http://localhost:5000/api/products?limit=12'),
          fetch('http://localhost:5000/api/products/categories'),
        ]);
        const prodData = await prodRes.json();
        const catData = await catRes.json();

        if (prodData.success) setFeaturedProducts(prodData.products || []);
        if (catData.success) setCategories(catData.categories || []);
      } catch (err) {
        console.error('Error fetching home data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const banners = [
    {
      title: 'Studio ANC Audio & Sound Architecture',
      subtitle: 'Spatial acoustic drivers, titanium diaphragm, 45-hour ultra-clear lossless wireless audio.',
      badge: 'AUDIO ENGINEERING DROP',
      btnText: 'Shop Acoustic Gear',
      category: 'Audio & Sound',
      bgGradient: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 40%, #4338ca 75%, #6366f1 100%)',
      img: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
      price: '$299.99',
    },
    {
      title: 'Next-Gen Esports & Precision Hardware',
      subtitle: 'Ultra-low latency mechanical switches, high-DPI optical sensors & 240Hz OLED color fidelity.',
      badge: 'PRO GAMING LABS',
      btnText: 'Explore Gaming Droplist',
      category: 'Gaming',
      bgGradient: 'linear-gradient(135deg, #3b0764 0%, #581c87 40%, #7e22ce 75%, #a855f7 100%)',
      img: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80',
      price: '$189.99',
    },
    {
      title: 'Titanium Smart Wearables & Biometrics',
      subtitle: 'Continuous health telemetry, sapphire glass crystal, ECG cardiac sensor with 10-day battery.',
      badge: 'NEXUS BIOMETRICS',
      btnText: 'Shop Wearables',
      category: 'Wearables',
      bgGradient: 'linear-gradient(135deg, #022c22 0%, #064e3b 40%, #047857 75%, #10b981 100%)',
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
        {/* Dynamic Hero Showcase Carousel */}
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
              boxShadow: '0 20px 50px -10px rgba(0, 0, 0, 0.45)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
            }}
          >
            {/* Ambient Background Radial Glow */}
            <div
              style={{
                position: 'absolute',
                right: '15%',
                top: '50%',
                transform: 'translate(50%, -50%)',
                width: '450px',
                height: '450px',
                background: 'radial-gradient(circle, rgba(255,255,255,0.15) 0%, transparent 70%)',
                pointerEvents: 'none',
              }}
            />

            <div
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
                  backdropFilter: 'blur(8px)',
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
                <Sparkles size={13} color="#fef08a" />
                {banners[bannerIndex].badge}
              </span>

              <h1
                style={{
                  fontSize: 'clamp(2rem, 3.5vw, 2.8rem)',
                  fontWeight: 900,
                  color: '#ffffff',
                  lineHeight: 1.15,
                  marginBottom: '16px',
                  letterSpacing: '-0.03em',
                  textShadow: '0 2px 10px rgba(0,0,0,0.3)',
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
                    backdropFilter: 'blur(8px)',
                  }}
                >
                  <span>Browse All Catalog</span>
                </button>
              </div>
            </div>

            {/* Showcase Image with Floating Card */}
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
                className="animate-float"
                style={{
                  maxWidth: '100%',
                  maxHeight: '100%',
                  objectFit: 'contain',
                  filter: 'drop-shadow(0 20px 30px rgba(0,0,0,0.5))',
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
                backdropFilter: 'blur(8px)',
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
                backdropFilter: 'blur(8px)',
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

        {/* Live Deals of the Day Banner with Glowing Countdown */}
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
            background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.08) 0%, rgba(168, 85, 247, 0.08) 100%)',
            border: '1px solid rgba(99, 102, 241, 0.25)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '12px',
                background: 'linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff',
                boxShadow: '0 4px 16px rgba(245, 158, 11, 0.4)',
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
                  ⚡ LIMITED TIME DROP
                </span>
              </div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>
                Deals of the Day: Extra 20% - 50% Off
              </h2>
            </div>
          </div>

          {/* Digital Flip-style Countdown */}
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

        {/* Curated Categories Grid */}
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
                CURATED SELECTIONS
              </span>
              <h2 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Explore by Category</h2>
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
              { name: 'Electronics', count: '48 Products', icon: Laptop, color: '#6366f1' },
              { name: 'Audio & Sound', count: '32 Products', icon: Headphones, color: '#ec4899' },
              { name: 'Wearables', count: '24 Products', icon: Watch, color: '#10b981' },
              { name: 'Gaming', count: '38 Products', icon: Gamepad2, color: '#8b5cf6' },
              { name: 'Fashion', count: '56 Products', icon: Shirt, color: '#f59e0b' },
              { name: 'Home & Living', count: '29 Products', icon: Home, color: '#06b6d4' },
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
                      backgroundColor: `rgba(${cat.color === '#6366f1' ? '99,102,241' : '16,185,129'}, 0.12)`,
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
                    <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '4px' }}>
                      {cat.name}
                    </h3>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>
                      {cat.count}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Interactive Tabbed Products Showcase */}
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
              <span style={{ fontSize: '0.74rem', fontWeight: 800, color: 'var(--primary)', letterSpacing: '0.06em' }}>
                POPULAR PICKS
              </span>
              <h2 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Featured Products</h2>
            </div>

            {/* Showcase Tab Filters */}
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
                { id: 'trending', label: 'Trending Drops', icon: Flame },
                { id: 'deals', label: 'Flash Deals', icon: Zap },
                { id: 'new', label: 'New Arrivals', icon: Sparkles },
                { id: 'top-rated', label: 'Top Rated', icon: Star },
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
                gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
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
                gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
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
              <span>Explore Complete Catalog ({featuredProducts.length}+ Items)</span>
              <ArrowRight size={18} />
            </button>
          </div>
        </section>

        {/* Interactive VIP Coupon Banner */}
        <section
          className="glass-card"
          style={{
            padding: '36px 32px',
            borderRadius: 'var(--radius-xl)',
            background: 'linear-gradient(135deg, rgba(79, 70, 229, 0.12) 0%, rgba(236, 72, 153, 0.12) 100%)',
            border: '1px solid rgba(99, 102, 241, 0.3)',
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
              <Sparkles size={14} /> VIP MEMBER PERK
            </span>
            <h2 style={{ fontSize: '1.8rem', fontWeight: 900, marginBottom: '10px' }}>
              Claim Extra 20% Off Your Entire Cart
            </h2>
            <p style={{ color: 'var(--text-body)', fontSize: '0.96rem', lineHeight: 1.5 }}>
              Use our exclusive limited-time coupon code at checkout to enjoy instant 20% discount plus earn double SuperCoins rewards.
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
