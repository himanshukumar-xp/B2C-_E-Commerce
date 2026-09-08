import React from 'react';
import {
  Truck,
  ShieldCheck,
  Headphones,
  CreditCard,
  Layers,
  Heart,
  Mail,
} from 'lucide-react';

const Footer = ({ setCurrentView, setSelectedCategory }) => {
  return (
    <footer
      style={{
        backgroundColor: '#090d16',
        borderTop: '1px solid var(--border-subtle)',
        marginTop: '80px',
      }}
    >
      {/* Feature Highlights Strip */}
      <div
        style={{
          borderBottom: '1px solid var(--border-subtle)',
          padding: '36px 0',
          background: 'rgba(255, 255, 255, 0.015)',
        }}
      >
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '24px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div
                style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: '12px',
                  background: 'rgba(99, 102, 241, 0.12)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Truck size={24} color="var(--primary-500)" />
              </div>
              <div>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700 }}>Free Express Delivery</h4>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>On all orders over $100</p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div
                style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: '12px',
                  background: 'rgba(16, 185, 129, 0.12)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <ShieldCheck size={24} color="var(--accent-emerald)" />
              </div>
              <div>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700 }}>30-Day Guarantee</h4>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Hassle-free 100% money back</p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div
                style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: '12px',
                  background: 'rgba(6, 182, 212, 0.12)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <CreditCard size={24} color="var(--accent-cyan)" />
              </div>
              <div>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700 }}>Demo Payment Gateway</h4>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Safe Card, UPI & QR simulation</p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div
                style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: '12px',
                  background: 'rgba(244, 63, 94, 0.12)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Headphones size={24} color="var(--accent-rose)" />
              </div>
              <div>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700 }}>24/7 Priority Care</h4>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Dedicated support team</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="container" style={{ padding: '60px 24px 30px' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '40px',
            marginBottom: '40px',
          }}
        >
          {/* Brand Col */}
          <div style={{ gridColumn: 'span 1' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
              <div
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '10px',
                  background: 'var(--primary-gradient)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Layers size={18} color="#ffffff" />
              </div>
              <span style={{ fontSize: '1.3rem', fontWeight: 800, fontFamily: 'var(--font-heading)' }}>
                NEXUS
              </span>
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: '16px' }}>
              Next-generation MERN e-commerce platform offering top-tier curated consumer technology, gaming hardware, and modern apparel.
            </p>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <span className="badge badge-primary">MERN Stack</span>
              <span className="badge badge-success">Local MongoDB</span>
              <span className="badge badge-warning">Demo Gateway</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '16px', color: '#ffffff' }}>
              Explore
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.86rem', color: 'var(--text-muted)' }}>
              <li>
                <button
                  onClick={() => { setCurrentView('shop'); setSelectedCategory('All'); }}
                  style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', textAlign: 'left' }}
                >
                  All Products
                </button>
              </li>
              <li>
                <button
                  onClick={() => { setCurrentView('shop'); setSelectedCategory('Gaming'); }}
                  style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', textAlign: 'left' }}
                >
                  Gaming Gear
                </button>
              </li>
              <li>
                <button
                  onClick={() => { setCurrentView('shop'); setSelectedCategory('Audio & Sound'); }}
                  style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', textAlign: 'left' }}
                >
                  Audio & Sound
                </button>
              </li>
              <li>
                <button
                  onClick={() => setCurrentView('cart')}
                  style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', textAlign: 'left' }}
                >
                  My Cart
                </button>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '16px', color: '#ffffff' }}>
              Categories
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.86rem', color: 'var(--text-muted)' }}>
              <li>
                <button
                  onClick={() => { setCurrentView('shop'); setSelectedCategory('Electronics'); }}
                  style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', textAlign: 'left' }}
                >
                  Electronics
                </button>
              </li>
              <li>
                <button
                  onClick={() => { setCurrentView('shop'); setSelectedCategory('Wearables'); }}
                  style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', textAlign: 'left' }}
                >
                  Wearables & Watches
                </button>
              </li>
              <li>
                <button
                  onClick={() => { setCurrentView('shop'); setSelectedCategory('Fashion'); }}
                  style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', textAlign: 'left' }}
                >
                  Fashion & Bags
                </button>
              </li>
              <li>
                <button
                  onClick={() => { setCurrentView('shop'); setSelectedCategory('Home & Living'); }}
                  style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', textAlign: 'left' }}
                >
                  Home & Living
                </button>
              </li>
            </ul>
          </div>

          {/* Newsletter Subscribe */}
          <div>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '16px', color: '#ffffff' }}>
              Stay Updated
            </h4>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '12px' }}>
              Subscribe for exclusive member deals, flash sales, and new drops.
            </p>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                type="email"
                placeholder="Enter your email"
                className="form-control"
                style={{ padding: '8px 12px', fontSize: '0.85rem' }}
              />
              <button
                className="btn btn-primary btn-sm"
                onClick={() => alert('Thanks for subscribing to Nexus Updates!')}
              >
                <Mail size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div
          style={{
            borderTop: '1px solid var(--border-subtle)',
            paddingTop: '24px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '16px',
            fontSize: '0.8rem',
            color: 'var(--text-dim)',
          }}
        >
          <div>
            © {new Date().getFullYear()} Nexus E-Commerce. Built with MERN Stack and Local Persistent MongoDB.
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span>Crafted with</span>
            <Heart size={14} color="var(--accent-rose)" fill="var(--accent-rose)" />
            <span>for maximum performance & aesthetic perfection</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
