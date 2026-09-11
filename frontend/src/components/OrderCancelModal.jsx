import React, { useState } from 'react';
import {
  X,
  AlertTriangle,
  RotateCcw,
  CheckCircle2,
  DollarSign,
  Clock,
  MapPin,
  HelpCircle,
  CreditCard,
} from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { useCart } from '../context/CartContext';

const CANCELLATION_REASONS = [
  {
    id: 'ordered_by_mistake',
    label: 'Ordered by mistake / Accidental purchase',
    icon: AlertTriangle,
    desc: 'Placed by mistake or added wrong quantity',
  },
  {
    id: 'better_price',
    label: 'Found a better price or deal elsewhere',
    icon: DollarSign,
    desc: 'Found a competitor or promotional discount',
  },
  {
    id: 'change_address',
    label: 'Need to update delivery address or phone number',
    icon: MapPin,
    desc: 'Incorrect delivery information was entered',
  },
  {
    id: 'delivery_too_long',
    label: 'Estimated delivery time is too long',
    icon: Clock,
    desc: 'Need the item sooner than scheduled arrival',
  },
  {
    id: 'change_payment',
    label: 'Want to change payment method',
    icon: CreditCard,
    desc: 'Prefer to pay with a different card or UPI',
  },
  {
    id: 'changed_mind',
    label: 'Decided against purchase / No longer needed',
    icon: RotateCcw,
    desc: 'Changed mind before shipment processing',
  },
  {
    id: 'other',
    label: 'Other reason',
    icon: HelpCircle,
    desc: 'Specify your feedback below',
  },
];

const OrderCancelModal = ({ order, isOpen, onClose, onOrderCancelled }) => {
  const { addToast } = useToast();
  const { addToCart } = useCart();

  const [selectedReason, setSelectedReason] = useState('ordered_by_mistake');
  const [comments, setComments] = useState('');
  const [restoreToCart, setRestoreToCart] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen || !order) return null;

  const handleCancelSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const userStored = JSON.parse(localStorage.getItem('nexus_user') || '{}');
      const token = userStored.token;

      const reasonObj = CANCELLATION_REASONS.find((r) => r.id === selectedReason);
      const reasonLabel = reasonObj ? reasonObj.label : selectedReason;

      const res = await fetch(`http://localhost:5000/api/orders/${order._id}/cancel`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          reason: reasonLabel,
          comments,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        if (restoreToCart && order.orderItems && order.orderItems.length > 0) {
          order.orderItems.forEach((item) => {
            addToCart(
              {
                _id: item.product,
                title: item.title,
                price: item.price,
                images: [item.image],
                stock: 99,
              },
              item.qty
            );
          });
          addToast('Items restored back to your Shopping Cart!', 'info');
        }

        addToast(data.message || 'Order cancelled successfully', 'success');
        if (onOrderCancelled) onOrderCancelled(data.order);
        onClose();
      } else {
        addToast(data.message || 'Failed to cancel order', 'error');
      }
    } catch (err) {
      addToast('Error connecting to cancellation service', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.65)',
        backdropFilter: 'blur(4px)',
        zIndex: 6000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '540px',
          maxHeight: '90vh',
          overflowY: 'auto',
          padding: '28px',
          position: 'relative',
          borderRadius: '4px',
          backgroundColor: '#ffffff',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.25)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '18px',
            right: '18px',
            background: 'none',
            border: 'none',
            color: '#64748b',
            cursor: 'pointer',
          }}
        >
          <X size={20} />
        </button>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '4px',
              backgroundColor: '#fff1f2',
              color: '#e11d48',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <AlertTriangle size={22} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#212121' }}>Cancel Order #{order._id.slice(-6).toUpperCase()}</h2>
            <p style={{ fontSize: '0.84rem', color: '#64748b' }}>
              Total: <strong>${order.totalPrice?.toFixed(2)}</strong> • {order.orderItems?.length || 0} items
            </p>
          </div>
        </div>

        {/* Refund Notice */}
        {order.isPaid && (
          <div
            style={{
              padding: '12px 14px',
              borderRadius: '4px',
              backgroundColor: '#f0fdf4',
              border: '1px solid #bbf7d0',
              marginBottom: '18px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            <CheckCircle2 size={18} color="#16a34a" style={{ flexShrink: 0 }} />
            <div style={{ fontSize: '0.82rem', color: '#166534' }}>
              <strong>Demo Refund:</strong> Full payment of <strong>${order.totalPrice?.toFixed(2)}</strong> will be refunded to your {order.paymentMethod}.
            </div>
          </div>
        )}

        <form onSubmit={handleCancelSubmit}>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ fontSize: '0.86rem', fontWeight: 700, color: '#212121', display: 'block', marginBottom: '10px' }}>
              Select Reason for Cancellation:
            </label>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {CANCELLATION_REASONS.map((r) => {
                const Icon = r.icon;
                const isSelected = selectedReason === r.id;
                return (
                  <label
                    key={r.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '10px 12px',
                      borderRadius: '4px',
                      backgroundColor: isSelected ? '#eff6ff' : '#ffffff',
                      border: isSelected ? '1px solid #2874f0' : '1px solid #e2e8f0',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <input
                      type="radio"
                      name="cancel_reason"
                      checked={isSelected}
                      onChange={() => setSelectedReason(r.id)}
                      style={{ accentColor: '#2874f0', cursor: 'pointer' }}
                    />
                    <Icon size={16} color={isSelected ? '#2874f0' : '#64748b'} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '0.84rem', fontWeight: 600, color: isSelected ? '#2874f0' : '#212121' }}>
                        {r.label}
                      </div>
                      <div style={{ fontSize: '0.72rem', color: '#878787' }}>
                        {r.desc}
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: '16px' }}>
            <label className="form-label">Additional Comments (Optional)</label>
            <textarea
              rows={2}
              placeholder="Tell us what went wrong..."
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              className="form-control"
              style={{ fontSize: '0.85rem' }}
            />
          </div>

          <div
            style={{
              padding: '10px 12px',
              borderRadius: '4px',
              backgroundColor: '#f8fafc',
              border: '1px solid #e2e8f0',
              marginBottom: '20px',
            }}
          >
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
                fontSize: '0.85rem',
                color: '#212121',
                fontWeight: 600,
              }}
            >
              <input
                type="checkbox"
                checked={restoreToCart}
                onChange={(e) => setRestoreToCart(e.target.checked)}
                style={{ width: '16px', height: '16px', accentColor: '#2874f0' }}
              />
              <span>Move items back to my active cart</span>
            </label>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              type="button"
              onClick={onClose}
              className="btn btn-secondary"
              style={{ flex: 1, borderRadius: '2px' }}
            >
              Keep My Order
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn btn-danger"
              style={{ flex: 1, borderRadius: '2px', fontWeight: 700 }}
            >
              {isSubmitting ? 'Cancelling...' : 'Confirm Cancellation'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default OrderCancelModal;
