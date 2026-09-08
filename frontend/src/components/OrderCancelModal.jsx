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
  ShoppingBag,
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
        // If user chose to restore items to cart, add them back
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
          addToast('Items have been restored back to your Shopping Cart!', 'info');
        }

        addToast(data.message || 'Order cancelled successfully', 'success');
        onOrderCancelled(data.order);
        onClose();
      } else {
        addToast(data.message || 'Failed to cancel order', 'error');
      }
    } catch (err) {
      addToast('Error connecting to order cancellation service', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        backdropFilter: 'blur(10px)',
        zIndex: 6000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}
      onClick={onClose}
    >
      <div
        className="glass-panel animate-fade-in"
        style={{
          width: '100%',
          maxWidth: '560px',
          maxHeight: '90vh',
          overflowY: 'auto',
          padding: '30px',
          position: 'relative',
          borderRadius: '24px',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.8)',
          border: '1px solid rgba(244, 63, 94, 0.3)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '20px',
            right: '20px',
            background: 'rgba(255, 255, 255, 0.05)',
            border: 'none',
            borderRadius: '50%',
            width: '32px',
            height: '32px',
            color: 'var(--text-muted)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <X size={18} />
        </button>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '18px' }}>
          <div
            style={{
              width: '46px',
              height: '46px',
              borderRadius: '12px',
              background: 'rgba(244, 63, 94, 0.15)',
              border: '1px solid rgba(244, 63, 94, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <AlertTriangle size={24} color="#fb7185" />
          </div>
          <div>
            <h2 style={{ fontSize: '1.45rem', fontWeight: 800 }}>Cancel Order #{order._id.slice(-6)}</h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Total: <strong>${order.totalPrice?.toFixed(2)}</strong> • {order.orderItems?.length || 0} items
            </p>
          </div>
        </div>

        {/* Demo Refund Guarantee Notice */}
        {order.isPaid && (
          <div
            style={{
              padding: '12px 16px',
              borderRadius: '12px',
              background: 'rgba(16, 185, 129, 0.12)',
              border: '1px solid rgba(16, 185, 129, 0.25)',
              marginBottom: '20px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <CheckCircle2 size={20} color="var(--accent-emerald)" style={{ flexShrink: 0 }} />
            <div style={{ fontSize: '0.82rem', color: '#f8fafc' }}>
              <strong>Instant Demo Refund:</strong> Full payment of <strong>${order.totalPrice?.toFixed(2)}</strong> will be credited back to your original payment method ({order.paymentMethod}).
            </div>
          </div>
        )}

        <form onSubmit={handleCancelSubmit}>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-main)', display: 'block', marginBottom: '10px' }}>
              Please select a cancellation reason:
            </label>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {CANCELLATION_REASONS.map((r) => {
                const Icon = r.icon;
                const isSelected = selectedReason === r.id;
                return (
                  <label
                    key={r.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '10px 14px',
                      borderRadius: '10px',
                      background: isSelected ? 'rgba(99, 102, 241, 0.15)' : 'rgba(255, 255, 255, 0.02)',
                      border: isSelected ? '1px solid var(--primary-500)' : '1px solid var(--border-subtle)',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <input
                      type="radio"
                      name="cancel_reason"
                      checked={isSelected}
                      onChange={() => setSelectedReason(r.id)}
                      style={{ accentColor: 'var(--primary-500)', cursor: 'pointer' }}
                    />
                    <Icon size={16} color={isSelected ? 'var(--primary-500)' : 'var(--text-dim)'} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '0.85rem', fontWeight: 600, color: isSelected ? '#ffffff' : 'var(--text-muted)' }}>
                        {r.label}
                      </div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>
                        {r.desc}
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Additional Comments */}
          <div className="form-group" style={{ marginBottom: '18px' }}>
            <label className="form-label">Additional Comments (Optional)</label>
            <textarea
              rows={2}
              placeholder="Tell us what went wrong or how we can improve..."
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              className="form-control"
              style={{ fontSize: '0.85rem' }}
            />
          </div>

          {/* Restore Items Option */}
          <div
            style={{
              padding: '12px 14px',
              borderRadius: '10px',
              background: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid var(--border-subtle)',
              marginBottom: '22px',
            }}
          >
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                cursor: 'pointer',
                fontSize: '0.85rem',
                color: 'var(--text-main)',
                fontWeight: 600,
              }}
            >
              <input
                type="checkbox"
                checked={restoreToCart}
                onChange={(e) => setRestoreToCart(e.target.checked)}
                style={{ width: '16px', height: '16px', accentColor: 'var(--primary-500)', cursor: 'pointer' }}
              />
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <ShoppingBag size={15} color="var(--primary-500)" />
                <span>Move order items back into my active Shopping Cart</span>
              </div>
            </label>
            <p style={{ fontSize: '0.74rem', color: 'var(--text-dim)', marginLeft: '26px', marginTop: '2px' }}>
              Allows you to easily re-order with updated quantities, alternate payment, or new address.
            </p>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '12px' }}>
            <button
              type="button"
              onClick={onClose}
              className="btn btn-secondary"
              style={{ flex: 1 }}
            >
              Keep My Order
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn btn-danger"
              style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
            >
              {isSubmitting ? 'Cancelling Order...' : 'Confirm Cancellation'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default OrderCancelModal;
