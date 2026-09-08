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
    <div className="container animate-fade-in" style={{ padding: '50px 24px', maxWidth: '780px' }}>
      {/* Celebration Header */}
      <div style={{ textAlign: 'center', marginBottom: '36px' }}>
        <div
          style={{
            width: '80px',
            height: '80px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.2) 0%, rgba(5, 150, 105, 0.4) 100%)',
            border: '2px solid var(--accent-emerald)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 20px',
            boxShadow: '0 0 30px rgba(16, 185, 129, 0.35)',
          }}
        >
          <CheckCircle2 size={44} color="var(--accent-emerald)" />
        </div>

        <span className="badge badge-success" style={{ marginBottom: '12px', fontSize: '0.8rem' }}>
          DEMO PAYMENT CONFIRMED
        </span>

        <h1 style={{ fontSize: '2.4rem', fontWeight: 800, marginBottom: '8px' }}>
          Thank You For Your Order!
        </h1>
        <p style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>
          Order <strong style={{ color: '#ffffff' }}>#{order._id}</strong> has been recorded in the local MongoDB database.
        </p>
      </div>

      {/* Invoice Receipt Box */}
      <div
        className="glass-panel"
        style={{
          padding: '32px',
          borderRadius: '24px',
          marginBottom: '32px',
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
            paddingBottom: '20px',
            borderBottom: '1px solid var(--border-subtle)',
            marginBottom: '24px',
          }}
        >
          <div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              TRANSACTION ID
            </span>
            <div style={{ fontSize: '0.95rem', fontWeight: 700, fontFamily: 'monospace', color: 'var(--accent-cyan)' }}>
              {order.paymentResult?.id || 'DEMO_TXN_SUCCESS'}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
              Payment Method: <strong style={{ color: '#ffffff' }}>{order.paymentMethod}</strong> {order.paymentResult?.cardLast4 ? `(•••• ${order.paymentResult.cardLast4})` : ''}
            </div>
          </div>

          <button
            onClick={handlePrint}
            className="btn btn-secondary btn-sm"
            style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <Printer size={14} />
            <span>Print Invoice</span>
          </button>
        </div>

        {/* Delivery Summary Banner */}
        <div
          style={{
            background: 'rgba(255, 255, 255, 0.02)',
            padding: '16px 20px',
            borderRadius: '14px',
            border: '1px solid var(--border-subtle)',
            marginBottom: '24px',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '16px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Calendar size={20} color="var(--primary-500)" />
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>ESTIMATED DELIVERY</div>
              <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#ffffff' }}>{estimatedDelivery}</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <MapPin size={20} color="var(--accent-emerald)" />
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>SHIPPING TO</div>
              <div style={{ fontSize: '0.85rem', color: '#ffffff', fontWeight: 600 }}>
                {order.shippingAddress?.fullName}, {order.shippingAddress?.city}
              </div>
            </div>
          </div>
        </div>

        {/* Itemized Products */}
        <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '16px' }}>
          Purchased Items
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
          {order.orderItems.map((item, idx) => (
            <div
              key={idx}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '10px 0',
                borderBottom: '1px solid rgba(255, 255, 255, 0.04)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <img src={item.image} alt={item.title} style={{ width: '44px', height: '44px', borderRadius: '8px', objectFit: 'cover' }} />
                <div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 600, color: '#ffffff' }}>{item.title}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>Qty: {item.qty}</div>
                </div>
              </div>
              <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                ${(item.qty * item.price).toFixed(2)}
              </div>
            </div>
          ))}
        </div>

        {/* Pricing Breakdown Total */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingTop: '12px', borderTop: '1px solid var(--border-subtle)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            <span>Subtotal</span>
            <span>${order.itemsPrice?.toFixed(2)}</span>
          </div>
          {order.discountAmount > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', color: 'var(--accent-emerald)' }}>
              <span>Promo Discount</span>
              <span>-${order.discountAmount?.toFixed(2)}</span>
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            <span>Shipping</span>
            <span>{order.shippingPrice === 0 ? 'FREE' : `$${order.shippingPrice?.toFixed(2)}`}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            <span>Tax</span>
            <span>${order.taxPrice?.toFixed(2)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.3rem', fontWeight: 800, marginTop: '8px', color: '#ffffff' }}>
            <span>Total Paid</span>
            <span>${order.totalPrice?.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Next Actions */}
      <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
        <button
          onClick={onTrackOrders}
          className="btn btn-primary"
          style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 24px' }}
        >
          <Package size={18} />
          <span>Track Order in Profile</span>
        </button>
        <button
          onClick={onContinueShopping}
          className="btn btn-secondary"
          style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 24px' }}
        >
          <ShoppingBag size={18} />
          <span>Continue Shopping</span>
        </button>
      </div>
    </div>
  );
};

export default OrderSuccessPage;
