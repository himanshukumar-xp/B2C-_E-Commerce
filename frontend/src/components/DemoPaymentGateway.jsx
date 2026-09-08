import React, { useState } from 'react';
import {
  CreditCard,
  QrCode,
  Building,
  Truck,
  ShieldCheck,
  Lock,
  CheckCircle2,
  Sparkles,
  Zap,
  ArrowRight,
  Smartphone,
} from 'lucide-react';
import { useToast } from '../context/ToastContext';

const DemoPaymentGateway = ({ order, onPaymentSuccess, onCancel }) => {
  const { addToast } = useToast();

  const [paymentMethod, setPaymentMethod] = useState('Card'); // 'Card' | 'UPI' | 'NetBanking' | 'COD'
  const [processing, setProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState('');

  // Card Form State
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');
  const [cardHolder, setCardHolder] = useState(order.shippingAddress?.fullName || 'Alex Johnson');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvv, setCardCvv] = useState('888');

  // UPI Form State
  const [upiId, setUpiId] = useState('alex@okhdfcbank');

  // NetBanking State
  const [selectedBank, setSelectedBank] = useState('Chase Bank');

  const autofillDemoCard = () => {
    setCardNumber('4242 4242 4242 4242');
    setCardHolder(order.shippingAddress?.fullName || 'Alex Johnson');
    setCardExpiry('12/28');
    setCardCvv('789');
    addToast('Demo Card auto-filled with test credentials!', 'info');
  };

  const handlePayNow = async (e) => {
    e.preventDefault();
    setProcessing(true);

    try {
      // Realistic simulation steps
      setProcessingStep('Securing demo 256-bit TLS handshake...');
      await new Promise((r) => setTimeout(r, 600));

      setProcessingStep('Validating simulated payment authorization...');
      await new Promise((r) => setTimeout(r, 700));

      setProcessingStep('Confirming settlement & reserving order inventory...');
      await new Promise((r) => setTimeout(r, 600));

      // Call Backend Pay API
      const userStored = JSON.parse(localStorage.getItem('nexus_user') || '{}');
      const token = userStored.token;

      const res = await fetch(`http://localhost:5000/api/orders/${order._id}/pay`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          paymentMethod,
          transactionId: `TXN_DEMO_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
          cardLast4: paymentMethod === 'Card' ? cardNumber.slice(-4).replace(/\s+/g, '') || '4242' : undefined,
          upiId: paymentMethod === 'UPI' ? upiId : undefined,
          payerName: cardHolder,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        addToast('🎉 Demo Payment Successful! Order confirmed.', 'success');
        onPaymentSuccess(data.order);
      } else {
        addToast(data.message || 'Payment simulation error', 'error');
      }
    } catch (err) {
      addToast('Payment processing error', 'error');
    } finally {
      setProcessing(false);
      setProcessingStep('');
    }
  };

  return (
    <div
      className="glass-panel animate-fade-in"
      style={{
        padding: '32px',
        borderRadius: '24px',
        border: '1px solid rgba(99, 102, 241, 0.3)',
        boxShadow: '0 20px 50px rgba(0, 0, 0, 0.5), 0 0 25px rgba(99, 102, 241, 0.2)',
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          paddingBottom: '20px',
          borderBottom: '1px solid var(--border-subtle)',
          marginBottom: '24px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #10b981 0%, #06b6d4 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ShieldCheck size={24} color="#ffffff" />
          </div>
          <div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800 }}>Nexus Demo Payment Gateway</h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--accent-emerald)' }}>
              <Lock size={12} />
              <span>Safe Sandbox Environment • No Real Money Required</span>
            </div>
          </div>
        </div>

        <div style={{ textAlign: 'right' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Amount Due</span>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#ffffff' }}>
            ${order.totalPrice.toFixed(2)}
          </div>
        </div>
      </div>

      {/* Payment Method Selector Tabs */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
          gap: '10px',
          marginBottom: '28px',
        }}
      >
        {[
          { id: 'Card', label: 'Credit / Debit', icon: CreditCard },
          { id: 'UPI', label: 'UPI / QR Scan', icon: QrCode },
          { id: 'NetBanking', label: 'Net Banking', icon: Building },
          { id: 'COD', label: 'Pay on Delivery', icon: Truck },
        ].map((m) => {
          const Icon = m.icon;
          const isSelected = paymentMethod === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setPaymentMethod(m.id)}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '8px',
                padding: '14px 10px',
                borderRadius: '14px',
                border: isSelected ? '1px solid var(--primary-500)' : '1px solid var(--border-subtle)',
                background: isSelected ? 'rgba(99, 102, 241, 0.15)' : 'rgba(255, 255, 255, 0.02)',
                color: isSelected ? '#ffffff' : 'var(--text-muted)',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
            >
              <Icon size={22} color={isSelected ? 'var(--primary-500)' : 'var(--text-muted)'} />
              <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>{m.label}</span>
            </button>
          );
        })}
      </div>

      {/* Method 1: Credit / Debit Card Simulator */}
      {paymentMethod === 'Card' && (
        <div>
          {/* Virtual Card Visual */}
          <div
            style={{
              background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4338ca 100%)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              borderRadius: '18px',
              padding: '24px',
              maxWidth: '380px',
              margin: '0 auto 28px',
              boxShadow: '0 12px 30px rgba(0, 0, 0, 0.5), 0 0 20px rgba(99, 102, 241, 0.3)',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <div style={{ width: '40px', height: '28px', background: 'linear-gradient(90deg, #d4af37, #f3e5ab)', borderRadius: '6px' }} />
              <span style={{ fontSize: '0.85rem', fontWeight: 800, letterSpacing: '0.1em', color: '#ffffff' }}>NEXUS CARD</span>
            </div>
            <div style={{ fontSize: '1.25rem', fontFamily: 'monospace', letterSpacing: '0.18em', color: '#ffffff', marginBottom: '20px' }}>
              {cardNumber || '•••• •••• •••• ••••'}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
              <div>
                <span style={{ fontSize: '0.65rem', color: '#a5b4fc', textTransform: 'uppercase' }}>Card Holder</span>
                <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#ffffff' }}>
                  {cardHolder || 'ALEX JOHNSON'}
                </div>
              </div>
              <div>
                <span style={{ fontSize: '0.65rem', color: '#a5b4fc', textTransform: 'uppercase' }}>Expires</span>
                <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#ffffff' }}>
                  {cardExpiry || '12/28'}
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '16px' }}>
            <button
              type="button"
              onClick={autofillDemoCard}
              className="btn btn-secondary btn-sm"
              style={{ fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <Sparkles size={14} color="var(--accent-amber)" />
              <span>Autofill Demo Test Card</span>
            </button>
          </div>

          <form onSubmit={handlePayNow}>
            <div className="form-group">
              <label className="form-label">Card Number</label>
              <input
                type="text"
                required
                maxLength="19"
                placeholder="4242 4242 4242 4242"
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value)}
                className="form-control"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Cardholder Name</label>
              <input
                type="text"
                required
                placeholder="Alex Johnson"
                value={cardHolder}
                onChange={(e) => setCardHolder(e.target.value)}
                className="form-control"
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label">Expiration (MM/YY)</label>
                <input
                  type="text"
                  required
                  placeholder="12/28"
                  maxLength="5"
                  value={cardExpiry}
                  onChange={(e) => setCardExpiry(e.target.value)}
                  className="form-control"
                />
              </div>

              <div className="form-group">
                <label className="form-label">CVV / Security Code</label>
                <input
                  type="password"
                  required
                  placeholder="•••"
                  maxLength="4"
                  value={cardCvv}
                  onChange={(e) => setCardCvv(e.target.value)}
                  className="form-control"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={processing}
              className="btn btn-accent btn-lg"
              style={{ width: '100%', marginTop: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            >
              {processing ? (
                <span>{processingStep || 'Processing Demo Payment...'}</span>
              ) : (
                <>
                  <Lock size={18} />
                  <span>Authorize Demo Payment (${order.totalPrice.toFixed(2)})</span>
                </>
              )}
            </button>
          </form>
        </div>
      )}

      {/* Method 2: UPI / QR Code Simulator */}
      {paymentMethod === 'UPI' && (
        <div style={{ textAlign: 'center', padding: '10px 0' }}>
          <div
            className="glass-panel"
            style={{
              display: 'inline-block',
              padding: '24px',
              borderRadius: '20px',
              background: '#ffffff',
              marginBottom: '20px',
            }}
          >
            {/* Styled Realistic QR Pattern */}
            <div
              style={{
                width: '180px',
                height: '180px',
                border: '4px solid #000000',
                padding: '8px',
                display: 'grid',
                gridTemplateColumns: 'repeat(5, 1fr)',
                gap: '4px',
                background: '#ffffff',
              }}
            >
              {Array.from({ length: 25 }).map((_, i) => (
                <div
                  key={i}
                  style={{
                    backgroundColor: [0, 1, 4, 5, 6, 8, 12, 14, 18, 20, 21, 24].includes(i) ? '#000000' : 'transparent',
                    borderRadius: '2px',
                  }}
                />
              ))}
            </div>
            <div style={{ color: '#000000', fontSize: '0.8rem', fontWeight: 800, marginTop: '8px' }}>
              SCAN TO PAY ${order.totalPrice.toFixed(2)}
            </div>
          </div>

          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
            Scan with any simulated UPI App (Google Pay, PhonePe, Paytm, BHIM)
          </p>

          <div className="form-group" style={{ maxWidth: '360px', margin: '0 auto 20px', textAlign: 'left' }}>
            <label className="form-label">Or enter your UPI ID</label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                className="form-control"
              />
            </div>
          </div>

          <button
            onClick={handlePayNow}
            disabled={processing}
            className="btn btn-accent btn-lg"
            style={{ minWidth: '280px', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
          >
            {processing ? (
              <span>{processingStep || 'Verifying UPI Callback...'}</span>
            ) : (
              <>
                <Smartphone size={18} />
                <span>Simulate Instant UPI Approval</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Method 3: Net Banking */}
      {paymentMethod === 'NetBanking' && (
        <div>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
            Select your preferred institution for simulated sandbox net-banking verification:
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '12px',
              marginBottom: '24px',
            }}
          >
            {[
              'Chase Bank',
              'Bank of America',
              'Wells Fargo',
              'Citigroup',
              'HDFC Bank',
              'ICICI Bank',
            ].map((bank) => (
              <button
                key={bank}
                type="button"
                onClick={() => setSelectedBank(bank)}
                style={{
                  padding: '14px',
                  borderRadius: '12px',
                  border: selectedBank === bank ? '1px solid var(--primary-500)' : '1px solid var(--border-subtle)',
                  background: selectedBank === bank ? 'rgba(99, 102, 241, 0.15)' : 'rgba(255, 255, 255, 0.02)',
                  color: selectedBank === bank ? '#ffffff' : 'var(--text-muted)',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                {bank}
              </button>
            ))}
          </div>

          <button
            onClick={handlePayNow}
            disabled={processing}
            className="btn btn-accent btn-lg"
            style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
          >
            {processing ? (
              <span>{processingStep || 'Authorizing Net Banking Gateway...'}</span>
            ) : (
              <>
                <Building size={18} />
                <span>Proceed to {selectedBank} Sandbox</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Method 4: Cash On Delivery */}
      {paymentMethod === 'COD' && (
        <div style={{ textAlign: 'center', padding: '20px 0' }}>
          <div
            style={{
              width: '60px',
              height: '60px',
              borderRadius: '50%',
              background: 'rgba(16, 185, 129, 0.12)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px',
            }}
          >
            <Truck size={30} color="var(--accent-emerald)" />
          </div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '8px' }}>
            Simulate Pay on Delivery
          </h3>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', maxWidth: '420px', margin: '0 auto 24px', lineHeight: 1.6 }}>
            Your order will be scheduled for immediate simulated dispatch. Payment will be collected in cash or card upon delivery.
          </p>

          <button
            onClick={handlePayNow}
            disabled={processing}
            className="btn btn-accent btn-lg"
            style={{ minWidth: '280px' }}
          >
            {processing ? 'Confirming Dispatch...' : 'Confirm Cash on Delivery Order'}
          </button>
        </div>
      )}
    </div>
  );
};

export default DemoPaymentGateway;
