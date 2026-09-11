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
      <div style={{ backgroundColor: '#f1f2f4', minHeight: '80vh', padding: '60px 0' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <h2 style={{ color: '#212121', marginBottom: '16px' }}>Your cart is empty</h2>
          <button onClick={onBack} className="btn btn-primary">
            Back to Shop
          </button>
        </div>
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
    <div style={{ backgroundColor: '#f1f2f4', minHeight: '85vh', padding: '30px 0 50px' }}>
      <div className="container" style={{ maxWidth: '1000px' }}>
        {/* Checkout Progress Stepper (Flipkart Style) */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '20px', marginBottom: '28px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '50%',
                backgroundColor: step === 'address' ? '#2874f0' : '#16a34a',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '0.82rem',
              }}
            >
              {step === 'payment' ? '✓' : '1'}
            </div>
            <span style={{ fontWeight: 700, fontSize: '0.9rem', color: step === 'address' ? '#212121' : '#64748b' }}>
              Delivery Address
            </span>
          </div>

          <div style={{ width: '40px', height: '2px', backgroundColor: step === 'payment' ? '#16a34a' : '#d1d5db' }} />

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '50%',
                backgroundColor: step === 'payment' ? '#2874f0' : '#e2e8f0',
                color: step === 'payment' ? '#ffffff' : '#878787',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '0.82rem',
              }}
            >
              2
            </div>
            <span style={{ fontWeight: 700, fontSize: '0.9rem', color: step === 'payment' ? '#212121' : '#878787' }}>
              Payment Method
            </span>
          </div>
        </div>

        {step === 'address' ? (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 340px',
              gap: '20px',
              alignItems: 'start',
            }}
          >
            {/* Address Form Card */}
            <div
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '4px',
                border: '1px solid #e5e7eb',
                boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                padding: '24px 28px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '18px', borderBottom: '1px solid #f1f5f9', paddingBottom: '12px' }}>
                <MapPin size={20} color="#2874f0" />
                <h2 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#212121' }}>
                  Enter Delivery Address
                </h2>
              </div>

              <form onSubmit={handleAddressSubmit}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div className="form-group">
                    <label className="form-label">Recipient Name *</label>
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

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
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

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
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
                  className="btn btn-buy-now btn-lg"
                  style={{ width: '100%', marginTop: '12px', borderRadius: '2px', fontWeight: 800 }}
                >
                  <span>{placingOrder ? 'CREATING ORDER...' : 'DELIVER TO THIS ADDRESS'}</span>
                  <Lock size={16} />
                </button>
              </form>
            </div>

            {/* Mini Order Summary Card */}
            <div
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '4px',
                border: '1px solid #e5e7eb',
                boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                padding: '20px',
              }}
            >
              <h3 style={{ fontSize: '0.85rem', fontWeight: 800, color: '#878787', textTransform: 'uppercase', marginBottom: '14px', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
                ORDER SUMMARY ({cartItems.length} ITEMS)
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '240px', overflowY: 'auto', marginBottom: '16px' }}>
                {cartItems.map((item) => (
                  <div key={item.product} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <img src={item.image} alt={item.title} style={{ width: '40px', height: '40px', objectFit: 'contain' }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#212121', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {item.title}
                      </div>
                      <div style={{ fontSize: '0.74rem', color: '#878787' }}>
                        Qty: {item.qty} × ${item.price.toFixed(2)}
                      </div>
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#212121' }}>
                      ${(item.qty * item.price).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>

              {/* Breakdown */}
              <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.86rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b' }}>
                  <span>Price</span>
                  <span>${itemsPrice.toFixed(2)}</span>
                </div>
                {discountAmount > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#388e3c' }}>
                    <span>Coupon Discount</span>
                    <span>-${discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b' }}>
                  <span>Delivery Charges</span>
                  <span style={{ color: '#388e3c', fontWeight: 600 }}>{shippingPrice === 0 ? 'FREE' : `$${shippingPrice.toFixed(2)}`}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b' }}>
                  <span>Tax (8%)</span>
                  <span>${taxPrice.toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.1rem', fontWeight: 800, color: '#212121', borderTop: '1px dashed #e2e8f0', paddingTop: '10px' }}>
                  <span>Total Amount</span>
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
                color: '#2874f0',
                cursor: 'pointer',
                marginBottom: '16px',
                fontSize: '0.88rem',
                fontWeight: 600,
              }}
            >
              <ArrowLeft size={16} />
              <span>Change Delivery Address</span>
            </button>

            <DemoPaymentGateway
              order={createdOrder}
              onPaymentSuccess={handlePaymentSuccess}
              onCancel={() => setStep('address')}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default CheckoutPage;
