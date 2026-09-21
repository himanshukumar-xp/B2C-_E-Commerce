import React from 'react';
import {
  CheckCircle2,
  Package,
  Printer,
  ShoppingBag,
  ArrowRight,
  ShieldCheck,
  Calendar,
  MapPin,
  Sparkles,
} from 'lucide-react';

const OrderSuccessPage = ({ order, onTrackOrders, onContinueShopping }) => {
  if (!order) return null;

  const handlePrint = () => {
    window.print();
  };

  const estimatedDelivery = new Date(Date.now() + 86400000 * 2).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="animate-fade-in" style={{ padding: '40px 0 70px' }}>
      <div className="container" style={{ maxWidth: '780px' }}>
        {/* Celebration Header */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div
            style={{
              width: '76px',
              height: '76px',
              borderRadius: '50%',
              backgroundColor: 'rgba(16, 185, 129, 0.15)',
              border: '2px solid var(--accent-emerald)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px',
              color: 'var(--accent-emerald)',
              boxShadow: '0 0 25px rgba(16, 185, 129, 0.35)',
            }}
          >
            <CheckCircle2 size={44} />
          </div>

          <span
            className="badge"
            style={{
              backgroundColor: 'rgba(16, 185, 129, 0.15)',
              color: 'var(--accent-emerald)',
              marginBottom: '10px',
              padding: '4px 12px',
            }}
          >
            PAYMENT CONFIRMED
          </span>

          <h1 style={{ fontSize: '2.2rem', fontWeight: 900, marginBottom: '8px' }}>
            Thank You For Your Order!
          </h1>
          <p style={{ fontSize: '0.98rem', color: 'var(--text-body)' }}>
            Order <strong style={{ color: 'var(--primary)', fontFamily: 'var(--font-mono)' }}>#{order._id.toUpperCase()}</strong> is being prepped in our automated hub.
          </p>
        </div>

        {/* Invoice Receipt Box */}
        <div
          className="glass-card"
          style={{
            borderRadius: 'var(--radius-xl)',
            padding: '32px',
            marginBottom: '28px',
          }}
        >
          {/* Receipt Header */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              flexWrap: 'wrap',
              gap: '16px',
              paddingBottom: '18px',
              borderBottom: '1px solid var(--border-subtle)',
              marginBottom: '24px',
            }}
          >
            <div>
              <span style={{ fontSize: '0.74rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 700 }}>
                TRANSACTION ID
              </span>
              <div style={{ fontSize: '1rem', fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--primary)' }}>
                {order.paymentResult?.id || 'DEMO_TXN_SUCCESS'}
              </div>
              <div style={{ fontSize: '0.84rem', color: 'var(--text-body)', marginTop: '4px' }}>
                Payment Method: <strong>{order.paymentMethod}</strong> {order.paymentResult?.cardLast4 ? `(•••• ${order.paymentResult.cardLast4})` : ''}
              </div>
            </div>

            <button
              onClick={handlePrint}
              className="btn btn-secondary btn-sm"
              style={{ borderRadius: 'var(--radius-full)', gap: '6px' }}
            >
              <Printer size={14} />
              <span>Print Invoice</span>
            </button>
          </div>

          {/* Delivery & Shipping Info */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '16px',
              backgroundColor: 'var(--bg-subtle)',
              border: '1px solid var(--border-subtle)',
              padding: '18px',
              borderRadius: 'var(--radius-lg)',
              marginBottom: '24px',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-dim)', fontSize: '0.78rem', fontWeight: 700, marginBottom: '6px' }}>
                <Calendar size={14} />
                <span>ESTIMATED DELIVERY</span>
              </div>
              <div style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--accent-emerald)' }}>
                {estimatedDelivery}
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-dim)', fontSize: '0.78rem', fontWeight: 700, marginBottom: '6px' }}>
                <MapPin size={14} />
                <span>SHIPPING DESTINATION</span>
              </div>
              <div style={{ fontSize: '0.86rem', color: 'var(--text-main)', lineHeight: 1.45 }}>
                <strong>{order.shippingAddress?.fullName}</strong><br />
                {order.shippingAddress?.address}, {order.shippingAddress?.city}, {order.shippingAddress?.state} {order.shippingAddress?.postalCode}
              </div>
            </div>
          </div>

          {/* Purchased Items List */}
          <div style={{ marginBottom: '24px' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: '14px' }}>
              Purchased Items ({order.orderItems?.length})
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {order.orderItems?.map((item, i) => (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 0',
                    borderBottom: '1px solid var(--border-subtle)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <img
                      src={item.image}
                      alt={item.title}
                      style={{ width: '44px', height: '44px', objectFit: 'contain', borderRadius: '8px', backgroundColor: 'var(--bg-subtle)' }}
                    />
                    <div>
                      <div style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text-main)' }}>{item.title}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>Quantity: {item.qty}</div>
                    </div>
                  </div>
                  <div style={{ fontWeight: 800, fontSize: '0.94rem', fontFamily: 'var(--font-heading)' }}>
                    ${(item.price * item.qty).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Total Row */}
          <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '1.1rem', fontWeight: 800 }}>Total Amount Paid</span>
            <span style={{ fontSize: '1.6rem', fontWeight: 900, fontFamily: 'var(--font-heading)', color: 'var(--primary)' }}>
              ${order.totalPrice?.toFixed(2)}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '14px', flexWrap: 'wrap' }}>
          <button onClick={onTrackOrders} className="btn btn-primary btn-lg" style={{ borderRadius: 'var(--radius-full)' }}>
            <Package size={18} />
            <span>Track Order Status</span>
          </button>
          <button onClick={onContinueShopping} className="btn btn-secondary btn-lg" style={{ borderRadius: 'var(--radius-full)' }}>
            <span>Continue Shopping</span>
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccessPage;
