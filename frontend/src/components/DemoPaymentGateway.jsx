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
  Smartphone,
  Check,
} from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';

const DemoPaymentGateway = ({ order, onPaymentSuccess, onCancel }) => {
  const { addToast } = useToast();
  const { user } = useAuth();

  const [paymentMethod, setPaymentMethod] = useState('Card'); // 'Card' | 'UPI' | 'NetBanking' | 'COD'
  const [processing, setProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  // Card Form State
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');
  const [cardHolder, setCardHolder] = useState(order?.shippingAddress?.fullName || user?.name || 'Alex Johnson');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvv, setCardCvv] = useState('888');

  // UPI Form State
  const [upiId, setUpiId] = useState('alex@okhdfcbank');

  // NetBanking State
  const [selectedBank, setSelectedBank] = useState('Chase Bank');

  const autofillDemoCard = () => {
    setCardNumber('4242 4242 4242 4242');
    setCardHolder(order?.shippingAddress?.fullName || user?.name || 'Alex Johnson');
    setCardExpiry('12/28');
    setCardCvv('789');
    addToast('Demo Card auto-filled with test credentials!', 'info');
  };

  const handlePayNow = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setProcessing(true);

    try {
      setProcessingStep('Securing demo 256-bit TLS handshake...');
      await new Promise((r) => setTimeout(r, 450));

      setProcessingStep('Validating simulated payment authorization...');
      await new Promise((r) => setTimeout(r, 500));

      setProcessingStep('Confirming settlement & reserving order inventory...');
      await new Promise((r) => setTimeout(r, 450));

      const token = user?.token || JSON.parse(localStorage.getItem('nexus_user') || '{}')?.token;

      if (!order?._id) {
        throw new Error('Order reference missing. Please try placing your order again.');
      }

      const paymentPayload = {
        paymentMethod,
        transactionId: `TXN_DEMO_${Date.now()}`,
        cardLast4: paymentMethod === 'Card' ? cardNumber.replace(/\D/g, '').slice(-4) || '4242' : undefined,
        upiId: paymentMethod === 'UPI' ? upiId : undefined,
        payerName: cardHolder || user?.name || 'Alex Johnson',
      };

      // Send payment confirmation request to backend (supports both POST and PUT)
      const res = await fetch(`http://localhost:5000/api/orders/${order._id}/pay`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(paymentPayload),
      });

      let data;
      try {
        data = await res.json();
      } catch (parseErr) {
        data = { success: false, message: `Server error response (${res.status} ${res.statusText})` };
      }

      if (res.ok && data.success) {
        setIsSuccess(true);
        addToast('Payment authorized successfully!', 'success');

        // Smooth visual transition before triggering order invoice completion
        setTimeout(() => {
          onPaymentSuccess(data.order || { ...order, isPaid: true, paymentMethod });
        }, 1400);
      } else {
        addToast(data.message || 'Payment simulation failed. Please retry.', 'error');
        setProcessing(false);
        setProcessingStep('');
      }
    } catch (err) {
      console.error('Payment error:', err);
      addToast(err.message || 'Error during payment processing', 'error');
      setProcessing(false);
      setProcessingStep('');
    }
  };

  // Smooth Success State Screen with Live Progression
  if (isSuccess) {
    return (
      <div
        className="animate-fade-in"
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '4px',
          border: '1px solid #e5e7eb',
          padding: '48px 32px',
          textAlign: 'center',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
          maxWidth: '600px',
          margin: '0 auto',
        }}
      >
        <div
          style={{
            width: '80px',
            height: '80px',
            borderRadius: '50%',
            backgroundColor: '#f0fdf4',
            border: '2px solid #16a34a',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 20px',
            animation: 'pulseRing 1.8s infinite',
          }}
        >
          <CheckCircle2 size={46} color="#16a34a" />
        </div>

        <span
          style={{
            backgroundColor: '#e8f5e9',
            color: '#16a34a',
            fontSize: '0.78rem',
            fontWeight: 800,
            padding: '4px 12px',
            borderRadius: '12px',
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
            display: 'inline-block',
            marginBottom: '12px',
          }}
        >
          Payment Confirmed
        </span>

        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#212121', marginBottom: '8px' }}>
          Payment Authorized Successfully!
        </h2>

        <p style={{ color: '#64748b', fontSize: '0.94rem', marginBottom: '16px' }}>
          Simulated settlement of <strong style={{ color: '#212121' }}>${order.totalPrice?.toFixed(2)}</strong> via {paymentMethod}
        </p>

        {/* Live Step Checklist */}
        <div
          style={{
            backgroundColor: '#f8fafc',
            borderRadius: '6px',
            border: '1px solid #f1f5f9',
            padding: '16px 20px',
            margin: '20px 0 24px',
            textAlign: 'left',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            fontSize: '0.86rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#16a34a', fontWeight: 600 }}>
            <Check size={16} />
            <span>256-bit Demo Handshake Verified</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#16a34a', fontWeight: 600 }}>
            <Check size={16} />
            <span>Order #{order._id?.slice(-8)?.toUpperCase()} Confirmed & Inventory Locked</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#2874f0', fontWeight: 600 }}>
            <Sparkles size={16} />
            <span>Generating Order Invoice & Redirecting...</span>
          </div>
        </div>

        {/* Progress Bar */}
        <div
          style={{
            width: '100%',
            height: '4px',
            backgroundColor: '#e2e8f0',
            borderRadius: '2px',
            overflow: 'hidden',
            marginBottom: '10px',
          }}
        >
          <div
            style={{
              height: '100%',
              backgroundColor: '#2874f0',
              animation: 'progressFill 1.4s ease-in-out forwards',
            }}
          />
        </div>

        <span style={{ fontSize: '0.8rem', color: '#878787' }}>
          Redirecting automatically to confirmation page...
        </span>
      </div>
    );
  }

  return (
    <div
      style={{
        backgroundColor: '#ffffff',
        borderRadius: '4px',
        border: '1px solid #e5e7eb',
        padding: '28px',
        boxShadow: '0 1px 4px rgba(0, 0, 0, 0.06)',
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
          paddingBottom: '16px',
          borderBottom: '1px solid #f1f5f9',
          marginBottom: '20px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '4px',
              backgroundColor: '#eff6ff',
              color: '#2874f0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ShieldCheck size={24} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#212121' }}>Demo Payment Gateway</h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', color: '#16a34a', fontWeight: 600 }}>
              <Lock size={12} />
              <span>Safe Sandbox Environment • Instant Simulated Confirmation</span>
            </div>
          </div>
        </div>

        <div style={{ textAlign: 'right' }}>
          <span style={{ fontSize: '0.78rem', color: '#878787' }}>Amount Due</span>
          <div style={{ fontSize: '1.45rem', fontWeight: 800, color: '#212121' }}>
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
          marginBottom: '24px',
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
                gap: '6px',
                padding: '12px 10px',
                borderRadius: '4px',
                border: isSelected ? '2px solid #2874f0' : '1px solid #e2e8f0',
                backgroundColor: isSelected ? '#eff6ff' : '#ffffff',
                color: isSelected ? '#2874f0' : '#4b5563',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              <Icon size={20} color={isSelected ? '#2874f0' : '#64748b'} />
              <span style={{ fontSize: '0.82rem', fontWeight: isSelected ? 700 : 600 }}>{m.label}</span>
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
              background: 'linear-gradient(135deg, #1e3a8a 0%, #2874f0 100%)',
              borderRadius: '8px',
              padding: '20px 24px',
              maxWidth: '360px',
              margin: '0 auto 20px',
              boxShadow: '0 8px 24px rgba(40, 116, 240, 0.25)',
              position: 'relative',
              color: '#ffffff',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <div style={{ width: '36px', height: '24px', background: 'linear-gradient(90deg, #d4af37, #f3e5ab)', borderRadius: '4px' }} />
              <span style={{ fontSize: '0.8rem', fontWeight: 800, letterSpacing: '0.08em' }}>NEXUS PAY</span>
            </div>
            <div style={{ fontSize: '1.2rem', fontFamily: 'monospace', letterSpacing: '0.14em', marginBottom: '16px' }}>
              {cardNumber || '•••• •••• •••• ••••'}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
              <div>
                <span style={{ fontSize: '0.62rem', color: '#bfdbfe', textTransform: 'uppercase' }}>Card Holder</span>
                <div style={{ fontSize: '0.85rem', fontWeight: 700 }}>
                  {cardHolder || 'ALEX JOHNSON'}
                </div>
              </div>
              <div>
                <span style={{ fontSize: '0.62rem', color: '#bfdbfe', textTransform: 'uppercase' }}>Expires</span>
                <div style={{ fontSize: '0.85rem', fontWeight: 700 }}>
                  {cardExpiry || '12/28'}
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '14px' }}>
            <button
              type="button"
              onClick={autofillDemoCard}
              className="btn btn-secondary btn-sm"
              style={{ fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '6px', borderRadius: '2px' }}
            >
              <Sparkles size={14} color="#f59e0b" />
              <span>Autofill Test Card</span>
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

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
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
                <label className="form-label">CVV</label>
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
              className="btn btn-buy-now btn-lg"
              style={{ width: '100%', marginTop: '12px', borderRadius: '2px', fontWeight: 800 }}
            >
              {processing ? (
                <span>{processingStep || 'Processing Demo Payment...'}</span>
              ) : (
                <>
                  <Lock size={16} />
                  <span>PAY ${order.totalPrice.toFixed(2)}</span>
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
            style={{
              display: 'inline-block',
              padding: '20px',
              borderRadius: '4px',
              border: '1px solid #e2e8f0',
              backgroundColor: '#f8fafc',
              marginBottom: '16px',
            }}
          >
            <div
              style={{
                width: '160px',
                height: '160px',
                border: '3px solid #212121',
                padding: '6px',
                display: 'grid',
                gridTemplateColumns: 'repeat(5, 1fr)',
                gap: '3px',
                backgroundColor: '#ffffff',
                margin: '0 auto',
              }}
            >
              {Array.from({ length: 25 }).map((_, i) => (
                <div
                  key={i}
                  style={{
                    backgroundColor: [0, 1, 4, 5, 6, 8, 12, 14, 18, 20, 21, 24].includes(i) ? '#212121' : 'transparent',
                    borderRadius: '1px',
                  }}
                />
              ))}
            </div>
            <div style={{ color: '#212121', fontSize: '0.8rem', fontWeight: 700, marginTop: '8px' }}>
              SCAN TO PAY ${order.totalPrice.toFixed(2)}
            </div>
          </div>

          <p style={{ fontSize: '0.86rem', color: '#64748b', marginBottom: '14px' }}>
            Scan with any UPI App (Google Pay, PhonePe, Paytm, BHIM)
          </p>

          <div className="form-group" style={{ maxWidth: '340px', margin: '0 auto 18px', textAlign: 'left' }}>
            <label className="form-label">Or enter your UPI ID</label>
            <input
              type="text"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              className="form-control"
            />
          </div>

          <button
            onClick={handlePayNow}
            disabled={processing}
            className="btn btn-buy-now btn-lg"
            style={{ minWidth: '280px', borderRadius: '2px', fontWeight: 800 }}
          >
            {processing ? processingStep || 'Verifying UPI...' : 'AUTHORIZE UPI PAYMENT'}
          </button>
        </div>
      )}

      {/* Method 3: Net Banking */}
      {paymentMethod === 'NetBanking' && (
        <div>
          <p style={{ fontSize: '0.88rem', color: '#64748b', marginBottom: '14px' }}>
            Select your bank to proceed with simulated net-banking:
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
              gap: '10px',
              marginBottom: '20px',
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
                  padding: '12px',
                  borderRadius: '4px',
                  border: selectedBank === bank ? '2px solid #2874f0' : '1px solid #e2e8f0',
                  backgroundColor: selectedBank === bank ? '#eff6ff' : '#ffffff',
                  color: selectedBank === bank ? '#2874f0' : '#212121',
                  fontWeight: selectedBank === bank ? 700 : 500,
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
            className="btn btn-buy-now btn-lg"
            style={{ width: '100%', borderRadius: '2px', fontWeight: 800 }}
          >
            {processing ? processingStep || 'Authorizing...' : `PROCEED WITH ${selectedBank.toUpperCase()}`}
          </button>
        </div>
      )}

      {/* Method 4: Cash On Delivery */}
      {paymentMethod === 'COD' && (
        <div style={{ textAlign: 'center', padding: '16px 0' }}>
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              backgroundColor: '#f0fdf4',
              color: '#16a34a',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 12px',
            }}
          >
            <Truck size={28} />
          </div>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#212121', marginBottom: '6px' }}>
            Pay on Delivery
          </h3>
          <p style={{ fontSize: '0.86rem', color: '#64748b', maxWidth: '380px', margin: '0 auto 20px', lineHeight: 1.5 }}>
            Pay in cash or digital scan when your order arrives.
          </p>

          <button
            onClick={handlePayNow}
            disabled={processing}
            className="btn btn-buy-now btn-lg"
            style={{ minWidth: '260px', borderRadius: '2px', fontWeight: 800 }}
          >
            {processing ? 'Confirming Dispatch...' : 'CONFIRM ORDER (PAY ON DELIVERY)'}
          </button>
        </div>
      )}
    </div>
  );
};

export default DemoPaymentGateway;
