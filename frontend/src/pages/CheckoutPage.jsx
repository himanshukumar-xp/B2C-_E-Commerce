import React, { useState } from 'react';
import {
  MapPin,
  CheckCircle2,
  Lock,
  ArrowLeft,
  Truck,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import DemoPaymentGateway from '../components/DemoPaymentGateway';

const CheckoutPage = ({ onBack, onOrderComplete, onOpenAuth }) => {
  const {
    cartItems,
    itemsPrice,
    discountAmount,
    shippingPrice,
    taxPrice,
    totalPrice,
    clearCart,
  } = useCart();
  const { user, isAuthenticated } = useAuth();
  const { addToast } = useToast();

  // Step progression: 'address' -> 'payment'
  const [step, setStep] = useState('address');
  const [createdOrder, setCreatedOrder] = useState(null);
  const [placingOrder, setPlacingOrder] = useState(false);

  // Address Form State (defaulting from profile if available)
  const [fullName, setFullName] = useState(user?.name || 'Alex Johnson');
  const [phone, setPhone] = useState(user?.phone || '+1 (555) 019-2834');
  const [street, setStreet] = useState(user?.address?.street || '100 Market Street, Suite 400');
  const [city, setCity] = useState(user?.address?.city || 'Seattle');
  const [state, setState] = useState(user?.address?.state || 'WA');
  const [postalCode, setPostalCode] = useState(user?.address?.postalCode || '98101');
  const [country, setCountry] = useState(user?.address?.country || 'United States');

  if (cartItems.length === 0 && !createdOrder) {
    return (
      <div className="container" style={{ padding: '60px 24px', textAlign: 'center' }}>
        <h2>Your cart is empty</h2>
        <button onClick={onBack} className="btn btn-primary" style={{ marginTop: '16px' }}>
          Back to Shop
        </button>
      </div>
    );
  }

  const handleAddressSubmit = async (e) => {
    e.preventDefault();

    if (!isAuthenticated) {
      addToast('Please sign in to proceed with order placement', 'info');
      onOpenAuth();
      return;
    }

    if (!fullName || !street || !city || !postalCode) {
      addToast('Please fill out all address fields', 'error');
      return;
    }

    setPlacingOrder(true);
    try {
      // Create initial Pending order in local MongoDB
      const res = await fetch('http://localhost:5000/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`,
        },
        body: JSON.stringify({
          orderItems: cartItems,
          shippingAddress: {
            fullName,
            address: street,
            city,
            state,
            postalCode,
            country,
            phone,
          },
          itemsPrice,
          taxPrice,
          shippingPrice,
          discountAmount,
          totalPrice,
          paymentMethod: 'Card',
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setCreatedOrder(data.order);
        setStep('payment');
        window.scrollTo(0, 0);
      } else {
        addToast(data.message || 'Error initializing order', 'error');
      }
    } catch (err) {
      addToast('Failed to connect to checkout service', 'error');
    } finally {
      setPlacingOrder(false);
    }
  };

  const handlePaymentSuccess = (updatedOrder) => {
    clearCart();
    onOrderComplete(updatedOrder);
  };

  return (
    <div className="container animate-fade-in" style={{ padding: '40px 24px', maxWidth: '1000px' }}>
      {/* Checkout Progress Stepper */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '24px', marginBottom: '36px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: step === 'address' ? 'var(--primary-gradient)' : 'var(--accent-emerald)',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: '0.85rem',
            }}
          >
            {step === 'payment' ? '✓' : '1'}
          </div>
          <span style={{ fontWeight: 600, fontSize: '0.9rem', color: step === 'address' ? '#ffffff' : 'var(--text-muted)' }}>
            Shipping Address
          </span>
        </div>

        <div style={{ width: '40px', height: '2px', background: step === 'payment' ? 'var(--accent-emerald)' : 'var(--border-subtle)' }} />

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: step === 'payment' ? 'var(--primary-gradient)' : 'rgba(255, 255, 255, 0.08)',
              color: step === 'payment' ? '#ffffff' : 'var(--text-dim)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: '0.85rem',
            }}
          >
            2
          </div>
          <span style={{ fontWeight: 600, fontSize: '0.9rem', color: step === 'payment' ? '#ffffff' : 'var(--text-dim)' }}>
            Demo Payment
          </span>
        </div>
      </div>

      {step === 'address' ? (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
            gap: '36px',
            alignItems: 'start',
          }}
        >
          {/* Address Form */}
          <div className="glass-panel" style={{ padding: '32px', borderRadius: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
              <MapPin size={22} color="var(--primary-500)" />
              <h2 style={{ fontSize: '1.4rem', fontWeight: 800 }}>Delivery Information</h2>
            </div>

            <form onSubmit={handleAddressSubmit}>
              <div className="form-group">
                <label className="form-label">Recipient Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Alex Johnson"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="form-control"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Phone Number *</label>
                <input
                  type="text"
                  required
                  placeholder="+1 (555) 019-2834"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="form-control"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Street Address *</label>
                <input
                  type="text"
                  required
                  placeholder="100 Market St, Apt 4B"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  className="form-control"
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div className="form-group">
                  <label className="form-label">City *</label>
                  <input
                    type="text"
                    required
                    placeholder="Seattle"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="form-control"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">State *</label>
                  <input
                    type="text"
                    required
                    placeholder="WA"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="form-control"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div className="form-group">
                  <label className="form-label">Postal Code *</label>
                  <input
                    type="text"
                    required
                    placeholder="98101"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    className="form-control"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Country *</label>
                  <input
                    type="text"
                    required
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="form-control"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={placingOrder}
                className="btn btn-primary btn-lg"
                style={{ width: '100%', marginTop: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
              >
                <span>{placingOrder ? 'Creating Order...' : 'Continue to Demo Payment'}</span>
                <Lock size={16} />
              </button>
            </form>
          </div>

          {/* Mini Order Summary */}
          <div className="glass-panel" style={{ padding: '28px', borderRadius: '20px' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '16px' }}>
              Order Items ({cartItems.length})
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '260px', overflowY: 'auto', marginBottom: '20px' }}>
              {cartItems.map((item) => (
                <div key={item.product} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <img src={item.image} alt={item.title} style={{ width: '48px', height: '48px', borderRadius: '8px', objectFit: 'cover' }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '0.88rem', fontWeight: 600, color: '#ffffff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {item.title}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>
                      Qty: {item.qty} × ${item.price.toFixed(2)}
                    </div>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>
                    ${(item.qty * item.price).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>

            {/* Breakdown */}
            <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                <span>Subtotal</span>
                <span>${itemsPrice.toFixed(2)}</span>
              </div>
              {discountAmount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--accent-emerald)' }}>
                  <span>Discount</span>
                  <span>-${discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                <span>Shipping</span>
                <span>{shippingPrice === 0 ? 'FREE' : `$${shippingPrice.toFixed(2)}`}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                <span>Tax (8%)</span>
                <span>${taxPrice.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.2rem', fontWeight: 800, marginTop: '8px', color: '#ffffff' }}>
                <span>Total Due</span>
                <span>${totalPrice.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Step 2: Interactive Demo Payment Gateway */
        <div>
          <button
            onClick={() => setStep('address')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              background: 'none',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              marginBottom: '20px',
              fontSize: '0.88rem',
            }}
          >
            <ArrowLeft size={16} />
            <span>Back to Address</span>
          </button>

          <DemoPaymentGateway
            order={createdOrder}
            onPaymentSuccess={handlePaymentSuccess}
            onCancel={() => setStep('address')}
          />
        </div>
      )}
    </div>
  );
};

export default CheckoutPage;
