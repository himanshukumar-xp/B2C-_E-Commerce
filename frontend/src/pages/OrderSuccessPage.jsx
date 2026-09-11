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
    <div style={{ backgroundColor: '#f1f2f4', minHeight: '85vh', padding: '40px 0 60px' }}>
      <div className="container" style={{ maxWidth: '780px' }}>
        {/* Celebration Header */}
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div
            style={{
              width: '72px',
              height: '72px',
              borderRadius: '50%',
              backgroundColor: '#f0fdf4',
              border: '2px solid #16a34a',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px',
            }}
          >
            <CheckCircle2 size={40} color="#16a34a" />
          </div>

          <span className="badge badge-success" style={{ marginBottom: '10px', fontSize: '0.8rem' }}>
            PAYMENT CONFIRMED
          </span>

          <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#212121', marginBottom: '6px' }}>
            Thank You For Your Order!
          </h1>
          <p style={{ fontSize: '0.95rem', color: '#64748b' }}>
            Order <strong style={{ color: '#212121' }}>#{order._id.toUpperCase()}</strong> has been confirmed and is being processed.
          </p>
        </div>

        {/* Invoice Receipt Box */}
        <div
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '4px',
            border: '1px solid #e5e7eb',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
            padding: '28px',
            marginBottom: '24px',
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
              paddingBottom: '16px',
              borderBottom: '1px solid #f1f5f9',
              marginBottom: '20px',
            }}
          >
            <div>
              <span style={{ fontSize: '0.75rem', color: '#878787', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                TRANSACTION ID
              </span>
              <div style={{ fontSize: '0.95rem', fontWeight: 700, fontFamily: 'monospace', color: '#2874f0' }}>
                {order.paymentResult?.id || 'DEMO_TXN_SUCCESS'}
              </div>
              <div style={{ fontSize: '0.82rem', color: '#64748b', marginTop: '4px' }}>
                Payment Method: <strong style={{ color: '#212121' }}>{order.paymentMethod}</strong> {order.paymentResult?.cardLast4 ? `(•••• ${order.paymentResult.cardLast4})` : ''}
              </div>
            </div>

            <button
              onClick={handlePrint}
              className="btn btn-secondary btn-sm"
              style={{ display: 'flex', alignItems: 'center', gap: '6px', borderRadius: '2px' }}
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
              backgroundColor: '#f8fafc',
              border: '1px solid #f1f5f9',
              padding: '16px',
              borderRadius: '4px',
              marginBottom: '24px',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#878787', fontSize: '0.78rem', marginBottom: '4px' }}>
                <Calendar size={14} />
                <span>ESTIMATED DELIVERY</span>
              </div>
              <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#16a34a' }}>
                {estimatedDelivery}
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#878787', fontSize: '0.78rem', marginBottom: '4px' }}>
                <MapPin size={14} />
                <span>SHIPPING ADDRESS</span>
              </div>
              <div style={{ fontSize: '0.85rem', color: '#212121', lineHeight: 1.4 }}>
                <strong>{order.shippingAddress?.fullName}</strong><br />
                {order.shippingAddress?.address}, {order.shippingAddress?.city}, {order.shippingAddress?.state} {order.shippingAddress?.postalCode}
              </div>
            </div>
          </div>

          {/* Purchased Items List */}
          <div style={{ marginBottom: '20px' }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#212121', marginBottom: '12px' }}>
              Purchased Items ({order.orderItems?.length})
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {order.orderItems?.map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f8fafc' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <img src={item.image} alt={item.title} style={{ width: '40px', height: '40px', objectFit: 'contain' }} />
                    <div>
                      <div style={{ fontSize: '0.88rem', fontWeight: 600, color: '#212121' }}>{item.title}</div>
                      <div style={{ fontSize: '0.76rem', color: '#878787' }}>Qty: {item.qty}</div>
                    </div>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#212121' }}>
                    ${(item.price * item.qty).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Total Row */}
          <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '1.05rem', fontWeight: 700, color: '#212121' }}>Total Amount Paid</span>
            <span style={{ fontSize: '1.4rem', fontWeight: 800, color: '#2874f0' }}>${order.totalPrice?.toFixed(2)}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '14px', flexWrap: 'wrap' }}>
          <button onClick={onTrackOrders} className="btn btn-primary btn-lg" style={{ borderRadius: '2px', fontWeight: 700 }}>
            <Package size={16} />
            <span>Track In Orders</span>
          </button>
          <button onClick={onContinueShopping} className="btn btn-secondary btn-lg" style={{ borderRadius: '2px', fontWeight: 700 }}>
            <span>Continue Shopping</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccessPage;
