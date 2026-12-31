import React, { useState } from 'react';
import { API_BASE, apiFetch } from '../config';
import { saveLocalOrder } from '../localStore';
import {
  MapPin,
  CheckCircle2,
  Lock,
  ArrowLeft,
  Truck,
  ShieldCheck,
  ShoppingBag,
  CreditCard,
  Check,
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

  // Address Form State
  const [fullName, setFullName] = useState(user?.name || 'Alex Johnson');
  const [phone, setPhone] = useState(user?.phone || '+1 (555) 019-2834');
  const [street, setStreet] = useState(user?.address?.street || '100 Market Street, Suite 400');
  const [city, setCity] = useState(user?.address?.city || 'Seattle');
  const [state, setState] = useState(user?.address?.state || 'WA');
  const [postalCode, setPostalCode] = useState(user?.address?.postalCode || '98101');
  const [country, setCountry] = useState(user?.address?.country || 'United States');

  if (cartItems.length === 0 && !createdOrder) {
    return (
      <div style={{ minHeight: '80vh', padding: '60px 0' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <h2 style={{ marginBottom: '16px' }}>Your Shopping Bag is Empty</h2>
          <button onClick={onBack} className="btn btn-primary" style={{ borderRadius: 'var(--radius-full)' }}>
            Back to Bag
          </button>
        </div>
      </div>
    );
  }

  // Backend unreachable: save the order on this device so checkout can continue.
  const createLocalOrder = () =>
    saveLocalOrder({
      _id: `local-order-${Date.now()}`,
      orderItems: cartItems.map((i) => ({
        product: i.product,
        title: i.title,
        qty: i.qty,
        image: i.image,
        price: i.price,
      })),
      shippingAddress: { fullName, address: street, city, state, postalCode, country, phone },
      paymentMethod: 'Card',
      itemsPrice,
      taxPrice,
      shippingPrice,
      discountAmount,
      totalPrice,
      isPaid: false,
      status: 'Pending',
      createdAt: new Date().toISOString(),
    });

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
      const res = await apiFetch(`${API_BASE}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`,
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
        addToast('Delivery address confirmed! Please choose a payment method.', 'success');
      } else {
        const localOrder = createLocalOrder();
        setCreatedOrder(localOrder);
        setStep('payment');
        addToast('Delivery address confirmed! Please choose a payment method.', 'success');
      }
    } catch (err) {
      // Backend unreachable: keep the order on this device and continue to payment.
      const localOrder = createLocalOrder();
      setCreatedOrder(localOrder);
      setStep('payment');
      addToast('Delivery address confirmed! Please choose a payment method.', 'success');
    } finally {
      setPlacingOrder(false);
    }
  };

  const handlePaymentSuccess = (updatedOrder) => {
    clearCart();
    onOrderComplete(updatedOrder);
  };

  return (
    <div className="animate-fade-in" style={{ padding: '24px 0 60px' }}>
      <div className="container">
        {/* Back Link */}
        <button
          onClick={onBack}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--primary)',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '0.86rem',
            fontWeight: 600,
            marginBottom: '20px',
            padding: 0,
          }}
        >
          <ArrowLeft size={16} /> Return to Shopping Bag
        </button>

        {/* Step Progress Tracker */}
        <div
          className="glass-panel"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px 24px',
            borderRadius: 'var(--radius-xl)',
            marginBottom: '32px',
            gap: '24px',
            maxWidth: '650px',
            margin: '0 auto 32px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '50%',
                backgroundColor: 'var(--primary)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: '0.8rem',
              }}
            >
              {step === 'payment' ? <Check size={16} /> : '1'}
            </div>
            <span style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-main)' }}>
              1. Delivery Address
            </span>
          </div>

          <div style={{ width: '40px', height: '2px', backgroundColor: step === 'payment' ? 'var(--primary)' : 'var(--border-subtle)' }} />

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '50%',
                backgroundColor: step === 'payment' ? 'var(--primary)' : 'var(--bg-subtle)',
                color: step === 'payment' ? '#ffffff' : 'var(--text-dim)',
                border: `1px solid ${step === 'payment' ? 'transparent' : 'var(--border-subtle)'}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: '0.8rem',
              }}
            >
              2
            </div>
            <span style={{ fontSize: '0.88rem', fontWeight: step === 'payment' ? 700 : 500, color: step === 'payment' ? 'var(--text-main)' : 'var(--text-dim)' }}>
              2. Secure Payment
            </span>
          </div>
        </div>

        {/* Step 1: Address Entry */}
        {step === 'address' && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))',
              gap: '32px',
              alignItems: 'start',
            }}
          >
            {/* Form Column */}
            <div className="glass-panel" style={{ padding: '28px', borderRadius: 'var(--radius-xl)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                <MapPin size={22} color="var(--primary)" />
                <h2 style={{ fontSize: '1.3rem', fontWeight: 800 }}>Shipping &amp; Delivery Destination</h2>
              </div>

              {!isAuthenticated && (
                <div
                  style={{
                    backgroundColor: 'rgba(99, 102, 241, 0.1)',
                    border: '1px solid rgba(99, 102, 241, 0.3)',
                    padding: '12px 16px',
                    borderRadius: 'var(--radius-md)',
                    marginBottom: '20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-main)' }}>
                    Have an account? Sign in for saved addresses and 2x points.
                  </span>
                  <button onClick={onOpenAuth} className="btn btn-secondary btn-sm" style={{ borderRadius: 'var(--radius-full)' }}>
                    Sign In
                  </button>
                </div>
              )}

              <form onSubmit={handleAddressSubmit}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '14px' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Full Name</label>
                    <input
                      type="text"
                      className="form-control"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Contact Phone</label>
                    <input
                      type="text"
                      className="form-control"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Street Address &amp; Apartment / Suite</label>
                  <input
                    type="text"
                    className="form-control"
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px', marginBottom: '14px' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">City</label>
                    <input
                      type="text"
                      className="form-control"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">State / Province</label>
                    <input
                      type="text"
                      className="form-control"
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">ZIP / Postal Code</label>
                    <input
                      type="text"
                      className="form-control"
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: '24px' }}>
                  <label className="form-label">Country</label>
                  <input
                    type="text"
                    className="form-control"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={placingOrder}
                  className="btn btn-primary btn-lg"
                  style={{ width: '100%', borderRadius: 'var(--radius-full)', fontWeight: 800 }}
                >
                  {placingOrder ? 'Confirming Address...' : 'Continue to Payment Method'}
                </button>
              </form>
            </div>

            {/* Sticky Mini Summary */}
            <div className="glass-panel" style={{ padding: '24px', borderRadius: 'var(--radius-xl)' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, borderBottom: '1px solid var(--border-subtle)', paddingBottom: '12px', marginBottom: '16px' }}>
                Order Summary ({cartItems.length} items)
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
                {cartItems.map((item) => (
                  <div key={item.product} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <img
                      src={item.image}
                      alt={item.title}
                      style={{ width: '44px', height: '44px', objectFit: 'contain', borderRadius: '6px', backgroundColor: 'var(--bg-subtle)' }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '0.86rem', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {item.title}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>
                        Qty: {item.qty} &bull; ${(item.price * item.qty).toFixed(2)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '14px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.88rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-body)' }}>
                  <span>Subtotal</span>
                  <span style={{ fontFamily: 'var(--font-mono)' }}>${itemsPrice.toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-body)' }}>
                  <span>Shipping</span>
                  <span style={{ fontFamily: 'var(--font-mono)' }}>{shippingPrice === 0 ? 'FREE' : `$${shippingPrice.toFixed(2)}`}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-body)' }}>
                  <span>Taxes</span>
                  <span style={{ fontFamily: 'var(--font-mono)' }}>${taxPrice.toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 900, fontSize: '1.2rem', color: 'var(--primary)', borderTop: '1px solid var(--border-subtle)', paddingTop: '10px', marginTop: '6px' }}>
                  <span>Total Due</span>
                  <span style={{ fontFamily: 'var(--font-heading)' }}>${totalPrice.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Payment Gateway */}
        {step === 'payment' && createdOrder && (
          <DemoPaymentGateway
            order={createdOrder}
            onSuccess={handlePaymentSuccess}
            onCancel={() => setStep('address')}
          />
        )}
      </div>
    </div>
  );
};

export default CheckoutPage;
