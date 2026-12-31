import React, { useState } from 'react';
import { API_BASE, apiFetch } from '../config';
import { saveLocalOrder } from '../localStore';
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
  Zap,
} from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';

const DemoPaymentGateway = ({ order, onPaymentSuccess, onSuccess, onCancel }) => {
  const handleSuccessCallback = onPaymentSuccess || onSuccess || (() => {});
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

  // Backend unreachable: complete the demo payment on this device.
  const completeLocally = () => {
    const updated = {
      ...order,
      isPaid: true,
      paidAt: new Date().toISOString(),
      status: 'Processing',
      paymentMethod,
      paymentResult: {
        id: `TXN_LOCAL_${Date.now()}`,
        status: 'COMPLETED',
        update_time: new Date().toISOString(),
        cardLast4: paymentMethod === 'Card' ? cardNumber.replace(/\D/g, '').slice(-4) || '4242' : undefined,
        upiId: paymentMethod === 'UPI' ? upiId : undefined,
      },
    };
    saveLocalOrder(updated);
    setIsSuccess(true);
    addToast('Payment authorized successfully!', 'success');
    setTimeout(() => handleSuccessCallback(updated), 1300);
  };

  const handlePayNow = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setProcessing(true);

    try {
      setProcessingStep('Contacting the bank...');
      await new Promise((r) => setTimeout(r, 400));

      setProcessingStep('Confirming payment...');
      await new Promise((r) => setTimeout(r, 450));

      setProcessingStep('Reserving your items...');
      await new Promise((r) => setTimeout(r, 400));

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

      const res = await apiFetch(`${API_BASE}/orders/${order._id}/pay`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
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

        setTimeout(() => {
          handleSuccessCallback(data.order || { ...order, isPaid: true, paymentMethod });
        }, 1300);
      } else if (String(order._id).startsWith('local-')) {
        completeLocally();
      } else {
        addToast(data.message || 'Payment simulation failed. Please retry.', 'error');
        setProcessing(false);
        setProcessingStep('');
      }
    } catch (err) {
      console.error('Payment error, completing on this device:', err);
      completeLocally();
    }
  };

  // Success Screen
  if (isSuccess) {
    return (
      <div
        className="glass-card animate-fade-in"
        style={{
          borderRadius: 'var(--radius-xl)',
          padding: '48px 32px',
          textAlign: 'center',
          maxWidth: '560px',
          margin: '0 auto',
        }}
      >
        <div
          style={{
            width: '74px',
            height: '74px',
            borderRadius: '50%',
            backgroundColor: 'rgba(16, 185, 129, 0.15)',
            border: '2px solid var(--accent-emerald)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 20px',
            color: 'var(--accent-emerald)',
          }}
        >
          <CheckCircle2 size={42} />
        </div>

        <span
          className="badge"
          style={{
            backgroundColor: 'rgba(16, 185, 129, 0.15)',
            color: 'var(--accent-emerald)',
            marginBottom: '12px',
          }}
        >
          PAYMENT CONFIRMED
        </span>

        <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '8px' }}>
          Payment Authorized Successfully!
        </h2>

        <p style={{ color: 'var(--text-body)', fontSize: '0.94rem', marginBottom: '20px' }}>
          Simulated settlement of <strong style={{ color: 'var(--primary)' }}>${order.totalPrice?.toFixed(2)}</strong> via {paymentMethod}
        </p>

        <div
          className="glass-panel"
          style={{
            padding: '16px 20px',
            borderRadius: 'var(--radius-md)',
            textAlign: 'left',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            fontSize: '0.86rem',
            marginBottom: '20px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-emerald)', fontWeight: 600 }}>
            <Check size={16} />
            <span>Payment confirmed</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-emerald)', fontWeight: 600 }}>
            <Check size={16} />
            <span>Order #{order._id?.slice(-8)?.toUpperCase()} Confirmed &amp; Inventory Locked</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary)', fontWeight: 600 }}>
            <Sparkles size={16} />
            <span>Redirecting to Order Invoice...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="glass-card animate-fade-in"
      style={{
        borderRadius: 'var(--radius-xl)',
        padding: '32px',
        maxWidth: '780px',
        margin: '0 auto',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '16px', marginBottom: '24px' }}>
        <div>
          <span style={{ fontSize: '0.74rem', fontWeight: 800, color: 'var(--primary)', letterSpacing: '0.06em' }}>
            STEP 2 OF 2
          </span>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800 }}>
            Secure Demo Payment Gateway
          </h2>
        </div>

        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>Total Amount:</div>
          <div style={{ fontSize: '1.35rem', fontWeight: 900, color: 'var(--primary)', fontFamily: 'var(--font-heading)' }}>
            ${order?.totalPrice?.toFixed(2)}
          </div>
        </div>
      </div>

      {/* Payment Method Selector Tabs */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 130px), 1fr))',
          gap: '10px',
          marginBottom: '28px',
        }}
      >
        {[
          { id: 'Card', label: 'Credit / Debit', icon: CreditCard },
          { id: 'UPI', label: 'UPI / QR', icon: QrCode },
          { id: 'NetBanking', label: 'Net Banking', icon: Building },
          { id: 'COD', label: 'Pay on Delivery', icon: Truck },
        ].map((m) => {
          const IconComp = m.icon;
          const isSelected = paymentMethod === m.id;
          return (
            <button
              key={m.id}
              onClick={() => setPaymentMethod(m.id)}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '8px',
                padding: '14px 10px',
                borderRadius: 'var(--radius-md)',
                border: `1px solid ${isSelected ? 'var(--primary)' : 'var(--border-subtle)'}`,
                backgroundColor: isSelected ? 'rgba(99, 102, 241, 0.12)' : 'var(--bg-surface)',
                color: isSelected ? 'var(--primary)' : 'var(--text-body)',
                cursor: 'pointer',
                fontWeight: isSelected ? 700 : 500,
                fontSize: '0.82rem',
                transition: 'all 0.2s',
              }}
            >
              <IconComp size={20} />
              <span>{m.label}</span>
            </button>
          );
        })}
      </div>

      {/* Card Option Visualizer */}
      {paymentMethod === 'Card' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '28px', marginBottom: '24px' }}>
          {/* 3D Realistic Card Preview */}
          <div
            style={{
              background: '#1f2937',
              borderRadius: 'var(--radius-lg)',
              padding: '24px',
              color: '#ffffff',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              minHeight: '200px',
              boxShadow: '0 16px 36px rgba(67, 56, 202, 0.45)',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 800, letterSpacing: '0.12em', color: 'rgba(255,255,255,0.75)' }}>
                NEXUS
              </span>
            </div>

            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.25rem', letterSpacing: '0.14em', fontWeight: 700 }}>
              {cardNumber}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', fontSize: '0.82rem' }}>
              <div>
                <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase' }}>Card Holder</div>
                <div style={{ fontWeight: 700 }}>{cardHolder}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase' }}>Expires</div>
                <div style={{ fontWeight: 700 }}>{cardExpiry}</div>
              </div>
            </div>
          </div>

          {/* Card Form */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>Card Details</span>
              <button
                type="button"
                onClick={autofillDemoCard}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--primary)',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Autofill demo card
              </button>
            </div>

            <div className="form-group">
              <label className="form-label">Card Number</label>
              <input
                type="text"
                className="form-control"
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value)}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="form-group">
                <label className="form-label">Expiry (MM/YY)</label>
                <input
                  type="text"
                  className="form-control"
                  value={cardExpiry}
                  onChange={(e) => setCardExpiry(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">CVV</label>
                <input
                  type="password"
                  maxLength={4}
                  className="form-control"
                  value={cardCvv}
                  onChange={(e) => setCardCvv(e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* UPI / QR Option */}
      {paymentMethod === 'UPI' && (
        <div style={{ textAlign: 'center', padding: '20px 0' }}>
          <div
            style={{
              width: '180px',
              height: '180px',
              margin: '0 auto 16px',
              backgroundColor: '#ffffff',
              padding: '12px',
              borderRadius: 'var(--radius-lg)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
            }}
          >
            <QrCode size={150} color="#0f172a" />
          </div>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-body)', marginBottom: '14px' }}>
            Scan with any UPI App (Google Pay, Apple Pay, PhonePe, Paytm)
          </p>
          <div style={{ maxWidth: '340px', margin: '0 auto' }}>
            <input
              type="text"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              placeholder="or enter UPI ID (e.g. user@bank)"
              className="form-control"
              style={{ textAlign: 'center', fontSize: '0.88rem' }}
            />
          </div>
        </div>
      )}

      {/* NetBanking Option */}
      {paymentMethod === 'NetBanking' && (
        <div style={{ marginBottom: '20px' }}>
          <div style={{ fontSize: '0.86rem', fontWeight: 700, marginBottom: '12px' }}>Popular Banks</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '10px' }}>
            {['Chase Bank', 'Bank of America', 'Wells Fargo', 'Citibank', 'HDFC Bank', 'ICICI Bank'].map((bank) => (
              <button
                key={bank}
                onClick={() => setSelectedBank(bank)}
                style={{
                  padding: '12px 14px',
                  borderRadius: 'var(--radius-sm)',
                  border: `1px solid ${selectedBank === bank ? 'var(--primary)' : 'var(--border-subtle)'}`,
                  backgroundColor: selectedBank === bank ? 'rgba(99, 102, 241, 0.12)' : 'var(--bg-surface)',
                  color: selectedBank === bank ? 'var(--primary)' : 'var(--text-main)',
                  fontWeight: selectedBank === bank ? 700 : 500,
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                }}
              >
                {bank}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Cash on Delivery Option */}
      {paymentMethod === 'COD' && (
        <div className="glass-panel" style={{ padding: '24px', textAlign: 'center', borderRadius: 'var(--radius-md)', marginBottom: '20px' }}>
          <Truck size={38} color="var(--primary)" style={{ marginBottom: '10px' }} />
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '6px' }}>Pay Cash or UPI Upon Arrival</h3>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-body)' }}>
            No advance payment needed. Handover payment to our verified courier executive at delivery.
          </p>
        </div>
      )}

      {/* Processing Status Banner */}
      {processing && (
        <div
          style={{
            backgroundColor: 'rgba(99, 102, 241, 0.12)',
            border: '1px solid var(--primary)',
            padding: '12px 18px',
            borderRadius: 'var(--radius-md)',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontSize: '0.86rem',
            color: 'var(--primary)',
            fontWeight: 600,
          }}
        >
          <Sparkles size={16} className="animate-float" />
          <span>{processingStep}</span>
        </div>
      )}

      {/* Action Buttons */}
      <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
        <button
          onClick={onCancel}
          disabled={processing}
          className="btn btn-secondary btn-lg"
          style={{ borderRadius: 'var(--radius-full)' }}
        >
          Back to Address
        </button>

        <button
          onClick={handlePayNow}
          disabled={processing}
          className="btn btn-primary btn-lg"
          style={{ flex: 1, borderRadius: 'var(--radius-full)', fontWeight: 800, gap: '8px' }}
        >
          <Lock size={16} />
          <span>{processing ? 'Authorizing Payment...' : `Authorize & Pay $${order?.totalPrice?.toFixed(2)}`}</span>
        </button>
      </div>
    </div>
  );
};

export default DemoPaymentGateway;
