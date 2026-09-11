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
} from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { useToast } from '../context/ToastContext';

const HomePage = ({ onNavigateShop, onViewProduct, onSelectCategory }) => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedCode, setCopiedCode] = useState(false);
  const [bannerIndex, setBannerIndex] = useState(0);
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
          fetch('http://localhost:5000/api/products?limit=8'),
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
      title: 'Mega Autumn Tech & Lifestyle Sale',
      subtitle: 'Up to 50% Off Top Brands • Titanium Wearables, ANC Audio, OLED Monitors',
      badge: 'FLIPKART-STYLE MEGA DEAL',
      btnText: 'Shop Mega Sale',
      category: 'Electronics',
      bgGradient: 'linear-gradient(135deg, #1e3a8a 0%, #2874f0 60%, #38bdf8 100%)',
      img: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
    },
    {
      title: 'Gaming Gear & Precision Peripherals',
      subtitle: 'Mechanical Keyboards, Wireless Gaming Mice & Ultra-wide Curved Monitors',
      badge: 'SPECIAL GAMER DROPS',
      btnText: 'Explore Gaming',
      category: 'Gaming',
      bgGradient: 'linear-gradient(135deg, #4c1d95 0%, #7c3aed 60%, #c084fc 100%)',
      img: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80',
    },
    {
      title: 'Smart Wearables & Health Trackers',
      subtitle: 'Titanium chassis, ECG sensor, AMOLED always-on display with 7-day battery',
      badge: 'NEXUS EXCLUSIVE',
      btnText: 'Shop Wearables',
      category: 'Wearables',
      bgGradient: 'linear-gradient(135deg, #065f46 0%, #059669 60%, #34d399 100%)',
      img: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
    },
  ];

  const handleCopyCode = () => {
    navigator.clipboard.writeText('SAVE20');
    setCopiedCode(true);
    addToast('Coupon code SAVE20 copied! Use at checkout for 20% off.', 'success');
    setTimeout(() => setCopiedCode(false), 3000);
  };

  const pad = (n) => String(n).padStart(2, '0');

  return (
    <div className="animate-fade-in" style={{ padding: '16px 0 40px' }}>
      <div className="container">
        {/* Flipkart-Style Hero Banner Carousel */}
        <section style={{ position: 'relative', marginBottom: '16px' }}>
          <div
            style={{
              background: banners[bannerIndex].bgGradient,
              borderRadius: '8px',
              overflow: 'hidden',
              minHeight: '290px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '36px 48px',
              color: '#ffffff',
              position: 'relative',
              boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
            }}
          >
            {/* Left Content */}
            <div style={{ maxWidth: '640px', zIndex: 2 }}>
              <span
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.2)',
                  backdropFilter: 'blur(8px)',
                  color: '#ffffff',
                  fontSize: '0.74rem',
                  fontWeight: 800,
                  padding: '4px 10px',
                  borderRadius: '3px',
                  letterSpacing: '0.04em',
                  display: 'inline-block',
                  marginBottom: '12px',
                }}
              >
                {banners[bannerIndex].badge}
              </span>

              <h1
                style={{
                  fontSize: 'clamp(1.8rem, 3.2vw, 2.7rem)',
                  fontWeight: 800,
                  lineHeight: 1.2,
                  marginBottom: '10px',
                  color: '#ffffff',
                }}
              >
                {banners[bannerIndex].title}
              </h1>

              <p
                style={{
                  fontSize: '1rem',
                  color: 'rgba(255, 255, 255, 0.9)',
                  marginBottom: '24px',
                  lineHeight: 1.5,
                }}
              >
                {banners[bannerIndex].subtitle}
              </p>

              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <button
                  onClick={() => onSelectCategory(banners[bannerIndex].category)}
                  className="btn btn-lg"
                  style={{
                    backgroundColor: '#ffffff',
                    color: '#2874f0',
                    fontWeight: 800,
                    borderRadius: '4px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                  }}
                >
                  <span>{banners[bannerIndex].btnText}</span>
                  <ArrowRight size={18} />
                </button>
                <button
                  onClick={() => onNavigateShop()}
                  className="btn btn-lg"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.15)',
                    color: '#ffffff',
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                    fontWeight: 700,
                    borderRadius: '4px',
                  }}
                >
                  View All Products
                </button>
              </div>
            </div>

            {/* Right Product Image */}
            <div
              style={{
                zIndex: 2,
                display: 'none',
                maxHeight: '260px',
                width: '320px',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              className="desktop-only-banner-img"
            >
              <img
                src={banners[bannerIndex].img}
                alt=""
                style={{
                  maxHeight: '240px',
                  maxWidth: '100%',
                  objectFit: 'contain',
                  filter: 'drop-shadow(0 15px 25px rgba(0,0,0,0.35))',
                }}
              />
            </div>

            {/* Carousel Arrows */}
            <button
              onClick={() => setBannerIndex((prev) => (prev === 0 ? banners.length - 1 : prev - 1))}
              style={{
                position: 'absolute',
                left: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                width: '36px',
                height: '56px',
                backgroundColor: 'rgba(255, 255, 255, 0.85)',
                color: '#212121',
                border: 'none',
                borderRadius: '4px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                zIndex: 5,
              }}
            >
              <ChevronLeft size={22} />
            </button>
            <button
              onClick={() => setBannerIndex((prev) => (prev === banners.length - 1 ? 0 : prev + 1))}
              style={{
                position: 'absolute',
                right: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                width: '36px',
                height: '56px',
                backgroundColor: 'rgba(255, 255, 255, 0.85)',
                color: '#212121',
                border: 'none',
                borderRadius: '4px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                zIndex: 5,
              }}
            >
              <ChevronRight size={22} />
            </button>
          </div>
        </section>

        {/* Flipkart Coupon Banner Strip */}
        <div
          style={{
            backgroundColor: '#ffffff',
            border: '1px solid #e5e7eb',
            borderRadius: '4px',
            padding: '12px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '16px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '4px',
                backgroundColor: '#eff6ff',
                color: '#2874f0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Tag size={20} />
            </div>
            <div>
              <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#212121' }}>
                Bank & Promotional Discount: Flat 20% Off!
              </div>
              <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                Apply promo code <strong style={{ color: '#2874f0' }}>SAVE20</strong> at checkout for instant 20% discount on entire cart.
              </div>
            </div>
          </div>

          <button
            onClick={handleCopyCode}
            style={{
              backgroundColor: '#f8fafc',
              border: '1px dashed #2874f0',
              color: '#2874f0',
              padding: '8px 16px',
              borderRadius: '4px',
              fontWeight: 700,
              fontSize: '0.85rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            {copiedCode ? <Check size={16} color="#16a34a" /> : <Copy size={16} />}
            <span>{copiedCode ? 'COPIED!' : 'CODE: SAVE20'}</span>
          </button>
        </div>

        {/* Flipkart "Deals of the Day" Section with Real-Time Countdown Timer */}
        <section
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '4px',
            border: '1px solid #e5e7eb',
            padding: '18px 20px',
            marginBottom: '16px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
          }}
        >
          {/* Header Row */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: '1px solid #f1f5f9',
              paddingBottom: '14px',
              marginBottom: '18px',
              flexWrap: 'wrap',
              gap: '12px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
              <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#212121' }}>
                Deals of the Day
              </h2>

              {/* Countdown Timer */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  backgroundColor: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  padding: '4px 10px',
                  borderRadius: '4px',
                  fontSize: '0.82rem',
                  color: '#878787',
                  fontWeight: 600,
                }}
              >
                <Clock size={16} color="#2874f0" />
                <span style={{ color: '#212121', fontWeight: 700 }}>
                  {pad(timeLeft.hours)} : {pad(timeLeft.minutes)} : {pad(timeLeft.seconds)} Left
                </span>
              </div>
            </div>

            <button
              onClick={() => onNavigateShop()}
              className="btn btn-primary btn-sm"
              style={{
                borderRadius: '2px',
                fontWeight: 700,
                letterSpacing: '0.02em',
              }}
            >
              VIEW ALL
            </button>
          </div>

          {/* Product Grid (Flipkart Desktop Row / Grid) */}
          {loading ? (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
                gap: '16px',
              }}
            >
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="skeleton" style={{ height: '360px' }} />
              ))}
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
                gap: '16px',
              }}
            >
              {featuredProducts.slice(0, 4).map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  onViewDetails={onViewProduct}
                />
              ))}
            </div>
          )}
        </section>

        {/* Curated Categories Bar (Flipkart Style) */}
        <section
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '4px',
            border: '1px solid #e5e7eb',
            padding: '20px',
            marginBottom: '16px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#212121' }}>
              Featured Collections & Top Picks
            </h3>
            <span style={{ fontSize: '0.82rem', color: '#2874f0', fontWeight: 700, cursor: 'pointer' }} onClick={() => onNavigateShop()}>
              Explore All Categories →
            </span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))',
              gap: '14px',
            }}
          >
            {[
              { name: 'Electronics', count: '4+ Items', discount: 'Up to 40% Off', img: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=400&q=80' },
              { name: 'Audio & Sound', count: '3+ Items', discount: 'From $49.99', img: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=400&q=80' },
              { name: 'Wearables', count: '2+ Items', discount: 'Min 25% Off', img: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=400&q=80' },
              { name: 'Gaming', count: '3+ Items', discount: 'Hot Deals', img: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=400&q=80' },
              { name: 'Fashion', count: '2+ Items', discount: 'Under $99', img: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=400&q=80' },
              { name: 'Home & Living', count: '2+ Items', discount: 'Up to 35% Off', img: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=400&q=80' },
            ].map((cat) => (
              <div
                key={cat.name}
                onClick={() => onSelectCategory(cat.name)}
                style={{
                  backgroundColor: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '6px',
                  padding: '14px',
                  textAlign: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-3px)';
                  e.currentTarget.style.borderColor = '#2874f0';
                  e.currentTarget.style.boxShadow = '0 6px 16px rgba(0,0,0,0.06)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.borderColor = '#e2e8f0';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                <img
                  src={cat.img}
                  alt={cat.name}
                  style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: '4px', margin: '0 auto 10px' }}
                />
                <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#212121', marginBottom: '2px' }}>
                  {cat.name}
                </h4>
                <div style={{ fontSize: '0.78rem', color: '#388e3c', fontWeight: 700 }}>
                  {cat.discount}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Featured Showcase Catalog Grid */}
        <section
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '4px',
            border: '1px solid #e5e7eb',
            padding: '20px',
            marginBottom: '16px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderBottom: '1px solid #f1f5f9',
              paddingBottom: '14px',
              marginBottom: '18px',
            }}
          >
            <div>
              <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#212121' }}>
                Trending Products & Best Sellers
              </h2>
              <span style={{ fontSize: '0.8rem', color: '#878787' }}>
                Handpicked premium selections with Nexus Assured badge & warranty
              </span>
            </div>

            <button
              onClick={() => onNavigateShop()}
              className="btn btn-secondary btn-sm"
              style={{ fontWeight: 700 }}
            >
              <span>Explore All</span>
              <ArrowRight size={14} />
            </button>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
              gap: '16px',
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
        </section>

        {/* Flipkart Trust & Guarantees Bar */}
        <div
          style={{
            backgroundColor: '#ffffff',
            border: '1px solid #e5e7eb',
            borderRadius: '4px',
            padding: '20px 24px',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '20px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ color: '#2874f0' }}><ShieldCheck size={28} /></div>
            <div>
              <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#212121' }}>100% Authentic Products</div>
              <div style={{ fontSize: '0.76rem', color: '#878787' }}>Nexus Assured quality check</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ color: '#16a34a' }}><RotateCcw size={28} /></div>
            <div>
              <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#212121' }}>7 Days Replacement</div>
              <div style={{ fontSize: '0.76rem', color: '#878787' }}>Hassle-free easy returns</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ color: '#fb641b' }}><Truck size={28} /></div>
            <div>
              <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#212121' }}>Free Express Delivery</div>
              <div style={{ fontSize: '0.76rem', color: '#878787' }}>On orders above $50</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ color: '#ff9f00' }}><CreditCard size={28} /></div>
            <div>
              <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#212121' }}>Secure Payment Options</div>
              <div style={{ fontSize: '0.76rem', color: '#878787' }}>Card, UPI, NetBanking & COD</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
