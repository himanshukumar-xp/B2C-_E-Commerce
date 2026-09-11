import React from 'react';
import {
  Truck,
  ShieldCheck,
  Headphones,
  CreditCard,
} from 'lucide-react';

const Footer = ({ setCurrentView, setSelectedCategory }) => {
  return (
    <footer
      style={{
        backgroundColor: '#172337',
        color: '#ffffff',
        borderTop: '1px solid #2874f0',
        marginTop: '60px',
      }}
    >
      {/* Feature Highlights Strip (Flipkart Style) */}
      <div
        style={{
          borderBottom: '1px solid #29384f',
          padding: '28px 0',
          backgroundColor: '#121c2c',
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
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Truck size={24} color="#ffe500" />
              <div>
                <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#ffffff' }}>Free Delivery Over $50</h4>
                <p style={{ fontSize: '0.78rem', color: '#878787' }}>Fast express door-step dispatch</p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <ShieldCheck size={24} color="#ffe500" />
              <div>
                <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#ffffff' }}>100% Nexus Assured</h4>
                <p style={{ fontSize: '0.78rem', color: '#878787' }}>Quality tested & guaranteed authentic</p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <CreditCard size={24} color="#ffe500" />
              <div>
                <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#ffffff' }}>Demo Payment Gateway</h4>
                <p style={{ fontSize: '0.78rem', color: '#878787' }}>Safe Card, UPI & QR simulation</p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Headphones size={24} color="#ffe500" />
              <div>
                <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#ffffff' }}>24/7 Help Center</h4>
                <p style={{ fontSize: '0.78rem', color: '#878787' }}>Round the clock customer support</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="container" style={{ padding: '40px 16px 24px' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '36px',
            marginBottom: '32px',
          }}
        >
          {/* Brand Col */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
              <span style={{ fontSize: '1.4rem', fontWeight: 800, fontStyle: 'italic', color: '#ffffff' }}>
                NEXUS
              </span>
              <span style={{ color: '#ffe500', fontWeight: 800, fontSize: '0.85rem' }}>Plus✦</span>
            </div>
            <p style={{ fontSize: '0.82rem', color: '#878787', lineHeight: 1.5, marginBottom: '14px' }}>
              India & Global inspired premier e-commerce platform offering top-tier consumer tech, smart electronics, audio gear, and fashion.
            </p>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              <span style={{ backgroundColor: '#29384f', color: '#ffe500', fontSize: '0.72rem', fontWeight: 700, padding: '2px 6px', borderRadius: '2px' }}>
                MERN Stack
              </span>
              <span style={{ backgroundColor: '#29384f', color: '#388e3c', fontSize: '0.72rem', fontWeight: 700, padding: '2px 6px', borderRadius: '2px' }}>
                Local MongoDB
              </span>
              <span style={{ backgroundColor: '#29384f', color: '#2874f0', fontSize: '0.72rem', fontWeight: 700, padding: '2px 6px', borderRadius: '2px' }}>
                Flipkart UI Mode
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 style={{ fontSize: '0.82rem', fontWeight: 800, color: '#878787', textTransform: 'uppercase', marginBottom: '14px', letterSpacing: '0.04em' }}>
              ABOUT
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.84rem', color: '#ffffff' }}>
              <li>
                <button
                  onClick={() => { setCurrentView('shop'); setSelectedCategory('All'); }}
                  style={{ background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer', textAlign: 'left', fontSize: '0.84rem' }}
                >
                  All Products
                </button>
              </li>
              <li>
                <button
                  onClick={() => { setCurrentView('shop'); setSelectedCategory('Gaming'); }}
                  style={{ background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer', textAlign: 'left', fontSize: '0.84rem' }}
                >
                  Gaming Gear
                </button>
              </li>
              <li>
                <button
                  onClick={() => { setCurrentView('shop'); setSelectedCategory('Audio & Sound'); }}
                  style={{ background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer', textAlign: 'left', fontSize: '0.84rem' }}
                >
                  Audio & Sound
                </button>
              </li>
              <li>
                <button
                  onClick={() => setCurrentView('cart')}
                  style={{ background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer', textAlign: 'left', fontSize: '0.84rem' }}
                >
                  My Cart
                </button>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 style={{ fontSize: '0.82rem', fontWeight: 800, color: '#878787', textTransform: 'uppercase', marginBottom: '14px', letterSpacing: '0.04em' }}>
              CONSUMER CATEGORIES
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.84rem', color: '#ffffff' }}>
              <li>
                <button
                  onClick={() => { setCurrentView('shop'); setSelectedCategory('Electronics'); }}
                  style={{ background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer', textAlign: 'left', fontSize: '0.84rem' }}
                >
                  Electronics & Monitors
                </button>
              </li>
              <li>
                <button
                  onClick={() => { setCurrentView('shop'); setSelectedCategory('Wearables'); }}
                  style={{ background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer', textAlign: 'left', fontSize: '0.84rem' }}
                >
                  Wearables & Smartwatches
                </button>
              </li>
              <li>
                <button
                  onClick={() => { setCurrentView('shop'); setSelectedCategory('Fashion'); }}
                  style={{ background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer', textAlign: 'left', fontSize: '0.84rem' }}
                >
                  Fashion & Lifestyle
                </button>
              </li>
              <li>
                <button
                  onClick={() => { setCurrentView('shop'); setSelectedCategory('Home & Living'); }}
                  style={{ background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer', textAlign: 'left', fontSize: '0.84rem' }}
                >
                  Home & Living
                </button>
              </li>
            </ul>
          </div>

          {/* Help & Contact */}
          <div>
            <h4 style={{ fontSize: '0.82rem', fontWeight: 800, color: '#878787', textTransform: 'uppercase', marginBottom: '14px', letterSpacing: '0.04em' }}>
              CUSTOMER HELP
            </h4>
            <p style={{ fontSize: '0.82rem', color: '#878787', marginBottom: '10px' }}>
              Payments, Shipping, Cancellation & Returns are fully active in Demo Mode.
            </p>
            <div style={{ fontSize: '0.82rem', color: '#ffffff' }}>
              Email: <span style={{ color: '#2874f0' }}>support@nexus.com</span><br />
              Toll Free: <span style={{ color: '#ffe500' }}>1800-208-9898</span>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div
          style={{
            borderTop: '1px solid #29384f',
            paddingTop: '20px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px',
            fontSize: '0.78rem',
            color: '#878787',
          }}
        >
          <div>
            © {new Date().getFullYear()} Nexus E-Commerce. All rights reserved.
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span>Engineered with Flipkart-Inspired Desktop UI & High Performance Persistence</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
