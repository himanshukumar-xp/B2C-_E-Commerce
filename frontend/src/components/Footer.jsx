import React, { useState } from 'react';
import {
  ShoppingBag,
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
    addToast('Thanks for subscribing. We will email you the 15% off code.', 'success');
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
                  
                  flexShrink: 0,
                }}
              >
                <Truck size={22} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.94rem', color: 'var(--text-main)' }}>
                  Free shipping
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>
                  On orders over $50
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div
                style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: 'var(--radius-md)',
                  background: '#059669',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#ffffff',
                  
                  flexShrink: 0,
                }}
              >
                <ShieldCheck size={22} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.94rem', color: 'var(--text-main)' }}>
                  Genuine products
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>
                  Sourced from sellers and brands
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div
                style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: 'var(--radius-md)',
                  background: '#d97706',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#ffffff',
                  
                  flexShrink: 0,
                }}
              >
                <RotateCcw size={22} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.94rem', color: 'var(--text-main)' }}>
                  30-day returns
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>
                  Cancel unused orders from your account
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div
                style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: 'var(--radius-md)',
                  background: '#6d28d9',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#ffffff',
                  
                  flexShrink: 0,
                }}
              >
                <CreditCard size={22} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.94rem', color: 'var(--text-main)' }}>
                  Secure checkout
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>
                  Demo payment - no real charge is made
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
            {/* Brand & newsletter */}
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
                    background: '#2563eb',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <ShoppingBag size={18} color="#ffffff" />
                </div>
                <span
                  style={{
                    fontFamily: 'var(--font-heading)',
                    fontWeight: 700,
                    fontSize: '1.3rem',
                    letterSpacing: '-0.02em',
                  }}
                >
                  <span className="gradient-text">Nexus</span> Store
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
                Online store for electronics, audio, smart watches, gaming gear and fashion.
              </p>

              {/* Newsletter */}
              <form onSubmit={handleSubscribe} style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="email"
                  placeholder="Your email address"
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
                Help
              </h4>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {[
                  { label: 'Track your orders', view: 'profile' },
                  { label: 'Wishlist', view: 'profile' },
                  { label: 'Browse products', view: 'shop' },
                  { label: 'Shipping info', view: 'home' },
                  { label: 'Returns and cancellations', view: 'cart' },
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

            {/* Contact */}
            <div>
              <h4 style={{ fontSize: '0.96rem', fontWeight: 700, marginBottom: '16px' }}>
                Contact us
              </h4>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-body)', lineHeight: 1.6, marginBottom: '12px' }}>
                Questions about an order or a product? Email us:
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
                <span>support@nexusstore.com</span>
              </div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {['Visa', 'Mastercard', 'UPI', 'PayPal'].map((pay) => (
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
            &copy; {new Date().getFullYear()} Nexus Store. All rights reserved.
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
