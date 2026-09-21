import React, { useState } from 'react';
import {
  Sparkles,
  ShieldCheck,
  Truck,
  RotateCcw,
  CreditCard,
  Send,
  ArrowUp,
  Heart,
  Headphones,
  CheckCircle2,
} from 'lucide-react';
import { useToast } from '../context/ToastContext';

const Footer = ({ setCurrentView, setSelectedCategory }) => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const { addToast } = useToast();

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      addToast('Please enter a valid email address', 'error');
      return;
    }
    setSubscribed(true);
    addToast('Welcome to the Nexus VIP Club! Check your inbox for 15% off.', 'success');
    setEmail('');
    setTimeout(() => setSubscribed(false), 5000);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const categories = [
    'Electronics',
    'Audio & Sound',
    'Wearables',
    'Gaming',
    'Fashion',
    'Home & Living',
  ];

  return (
    <footer
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderTop: '1px solid var(--border-subtle)',
        marginTop: '60px',
        position: 'relative',
        zIndex: 10,
      }}
    >
      {/* Top Value Propositions Strip */}
      <div
        style={{
          borderBottom: '1px solid var(--border-subtle)',
          backgroundColor: 'var(--bg-canvas)',
          padding: '28px 0',
        }}
      >
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '24px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div
                style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--primary-gradient)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#ffffff',
                  boxShadow: '0 4px 14px rgba(99, 102, 241, 0.35)',
                  flexShrink: 0,
                }}
              >
                <Truck size={22} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.94rem', color: 'var(--text-main)' }}>
                  Free Worldwide Shipping
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>
                  On all qualifying orders over $50
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div
                style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: 'var(--radius-md)',
                  background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#ffffff',
                  boxShadow: '0 4px 14px rgba(16, 185, 129, 0.35)',
                  flexShrink: 0,
                }}
              >
                <ShieldCheck size={22} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.94rem', color: 'var(--text-main)' }}>
                  100% Authentic Products
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>
                  Direct manufacturer warranty
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div
                style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: 'var(--radius-md)',
                  background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#ffffff',
                  boxShadow: '0 4px 14px rgba(245, 158, 11, 0.35)',
                  flexShrink: 0,
                }}
              >
                <RotateCcw size={22} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.94rem', color: 'var(--text-main)' }}>
                  30-Day Hassle-Free Returns
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>
                  Instant refund guarantee
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div
                style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: 'var(--radius-md)',
                  background: 'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#ffffff',
                  boxShadow: '0 4px 14px rgba(139, 92, 246, 0.35)',
                  flexShrink: 0,
                }}
              >
                <CreditCard size={22} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.94rem', color: 'var(--text-main)' }}>
                  256-Bit Encrypted Payments
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>
                  Bank-grade security protocols
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links & Newsletter */}
      <div style={{ padding: '56px 0 40px' }}>
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '40px',
            }}
          >
            {/* Brand Story & Newsletter */}
            <div style={{ gridColumn: 'span 1' }}>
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
                  marginBottom: '16px',
                }}
              >
                <div
                  style={{
                    width: '34px',
                    height: '34px',
                    borderRadius: '8px',
                    background: 'var(--primary-gradient)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Sparkles size={18} color="#ffffff" />
                </div>
                <span
                  style={{
                    fontFamily: 'var(--font-heading)',
                    fontWeight: 900,
                    fontSize: '1.35rem',
                    letterSpacing: '-0.03em',
                  }}
                >
                  <span className="gradient-text">NEXUS</span> LUXE
                </span>
              </div>

              <p
                style={{
                  fontSize: '0.88rem',
                  color: 'var(--text-body)',
                  lineHeight: 1.6,
                  marginBottom: '20px',
                }}
              >
                Elevating everyday living with premium electronics, cutting-edge audio, titanium wearables, and gaming craftsmanship.
              </p>

              {/* VIP Newsletter Box */}
              <form onSubmit={handleSubscribe} style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="email"
                  placeholder="Enter email for 15% off..."
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="form-control"
                  style={{ fontSize: '0.85rem', padding: '9px 12px' }}
                />
                <button type="submit" className="btn btn-primary btn-sm" style={{ padding: '0 16px' }}>
                  {subscribed ? <CheckCircle2 size={16} /> : <Send size={16} />}
                </button>
              </form>
            </div>

            {/* Product Categories */}
            <div>
              <h4 style={{ fontSize: '0.96rem', fontWeight: 700, marginBottom: '16px' }}>
                Explore Catalog
              </h4>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {categories.map((cat) => (
                  <li key={cat}>
                    <button
                      onClick={() => {
                        setSelectedCategory(cat);
                        setCurrentView('shop');
                        window.scrollTo(0, 0);
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--text-body)',
                        fontSize: '0.88rem',
                        cursor: 'pointer',
                        padding: 0,
                        transition: 'color 0.2s',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--primary)')}
                      onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-body)')}
                    >
                      <span>&rsaquo;</span> {cat}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Customer Care */}
            <div>
              <h4 style={{ fontSize: '0.96rem', fontWeight: 700, marginBottom: '16px' }}>
                Customer Experience
              </h4>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {[
                  { label: 'Track Active Orders', view: 'profile' },
                  { label: 'Wishlist & Favorites', view: 'profile' },
                  { label: 'Browse New Releases', view: 'shop' },
                  { label: 'Shipping & Delivery Policy', view: 'home' },
                  { label: 'Returns & Cancellation Hub', view: 'cart' },
                ].map((item, idx) => (
                  <li key={idx}>
                    <button
                      onClick={() => {
                        setCurrentView(item.view);
                        window.scrollTo(0, 0);
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--text-body)',
                        fontSize: '0.88rem',
                        cursor: 'pointer',
                        padding: 0,
                        transition: 'color 0.2s',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--primary)')}
                      onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-body)')}
                    >
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* VIP Concierge & Security */}
            <div>
              <h4 style={{ fontSize: '0.96rem', fontWeight: 700, marginBottom: '16px' }}>
                24/7 VIP Concierge
              </h4>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-body)', lineHeight: 1.6, marginBottom: '12px' }}>
                Need personalized assistance with an order or product recommendation?
              </p>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  color: 'var(--primary)',
                  fontWeight: 700,
                  fontSize: '0.92rem',
                  marginBottom: '16px',
                }}
              >
                <Headphones size={18} />
                <span>support@nexusluxe.com</span>
              </div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {['VISA', 'MASTERCARD', 'APPLE PAY', 'UPI', 'PAYPAL'].map((pay) => (
                  <span
                    key={pay}
                    style={{
                      fontSize: '0.68rem',
                      fontWeight: 800,
                      backgroundColor: 'var(--bg-subtle)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: '4px',
                      padding: '3px 8px',
                      color: 'var(--text-dim)',
                    }}
                  >
                    {pay}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar with Copyright & Scroll to top */}
      <div
        style={{
          borderTop: '1px solid var(--border-subtle)',
          padding: '18px 0',
          backgroundColor: 'var(--bg-surface-elevated)',
        }}
      >
        <div
          className="container"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>
            &copy; {new Date().getFullYear()} NEXUS LUXE E-Commerce Inc. All rights reserved. Crafted with precision.
          </div>

          <button
            onClick={scrollToTop}
            className="btn btn-secondary btn-sm"
            style={{
              borderRadius: 'var(--radius-full)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '0.8rem',
            }}
          >
            <ArrowUp size={14} /> Back to Top
          </button>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
