import React, { useState } from 'react';
import { API_BASE, apiFetch } from '../config';
import { saveLocalOrder } from '../localStore';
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

const OrderCancelModal = ({ order, isOpen = true, onClose, onOrderCancelled }) => {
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

      // Backend unreachable (or a locally-created order): cancel on this device.
      const cancelLocally = () => {
        const updated = saveLocalOrder({
          ...order,
          status: 'Cancelled',
          cancellationReason: reasonLabel,
          cancellationComments: comments,
          cancelledAt: new Date().toISOString(),
          refundStatus: order.isPaid ? 'REFUNDED' : 'NONE',
        });
        if (restoreToCart && order.orderItems?.length > 0) {
          order.orderItems.forEach((item) => {
            addToCart({ _id: item.product, title: item.title, price: item.price, images: [item.image], stock: 99 }, item.qty);
          });
          addToast('Items restored back to your Shopping Bag!', 'info');
        }
        addToast('Order cancelled successfully', 'success');
        if (onOrderCancelled) onOrderCancelled(updated);
        onClose();
      };

      const res = await apiFetch(`${API_BASE}/orders/${order._id}/cancel`, {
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
          addToast('Items restored back to your Shopping Bag!', 'info');
        }

        addToast(data.message || 'Order cancelled successfully', 'success');
        if (onOrderCancelled) onOrderCancelled(data.order);
        onClose();
      } else if (String(order._id).startsWith('local-')) {
        cancelLocally();
      } else {
        addToast(data.message || 'Failed to cancel order', 'error');
      }
    } catch (err) {
      cancelLocally();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="glass-card animate-fade-in"
        style={{
          width: '100%',
          maxWidth: '560px',
          maxHeight: '90vh',
          overflowY: 'auto',
          padding: '30px',
          position: 'relative',
          borderRadius: 'var(--radius-xl)',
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
            background: 'none',
            border: 'none',
            color: 'var(--text-dim)',
            cursor: 'pointer',
          }}
        >
          <X size={20} />
        </button>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '16px' }}>
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'rgba(244, 63, 94, 0.15)',
              color: 'var(--accent-rose)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <RotateCcw size={22} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Cancel Order Request</h2>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>
              Order #{order._id?.slice(-8)?.toUpperCase()} &bull; ${order.totalPrice?.toFixed(2)}
            </div>
          </div>
        </div>

        {/* Warning Policy Box */}
        <div
          style={{
            backgroundColor: 'rgba(245, 158, 11, 0.1)',
            border: '1px solid rgba(245, 158, 11, 0.25)',
            borderRadius: 'var(--radius-md)',
            padding: '12px 16px',
            marginBottom: '20px',
            fontSize: '0.82rem',
            color: 'var(--text-body)',
            lineHeight: 1.5,
          }}
        >
          <strong>Refund Guarantee:</strong> Any paid amount will be credited back to your original payment method within 1-3 business days.
        </div>

        {/* Form */}
        <form onSubmit={handleCancelSubmit}>
          <div style={{ fontSize: '0.86rem', fontWeight: 700, marginBottom: '10px' }}>
            Select Cancellation Reason:
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '20px' }}>
            {CANCELLATION_REASONS.map((reason) => {
              const IconComponent = reason.icon;
              const isSelected = selectedReason === reason.id;
              return (
                <label
                  key={reason.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-md)',
                    border: `1px solid ${isSelected ? 'var(--primary)' : 'var(--border-subtle)'}`,
                    backgroundColor: isSelected ? 'rgba(99, 102, 241, 0.12)' : 'var(--bg-surface)',
                    cursor: 'pointer',
                    transition: 'all 0.15s',
                  }}
                >
                  <input
                    type="radio"
                    name="cancellationReason"
                    value={reason.id}
                    checked={isSelected}
                    onChange={() => setSelectedReason(reason.id)}
                    style={{ accentColor: 'var(--primary)' }}
                  />
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
                    <IconComponent size={16} color={isSelected ? 'var(--primary)' : 'var(--text-dim)'} />
                    <div>
                      <div style={{ fontSize: '0.86rem', fontWeight: isSelected ? 700 : 500, color: isSelected ? 'var(--text-main)' : 'var(--text-body)' }}>
                        {reason.label}
                      </div>
                      <div style={{ fontSize: '0.74rem', color: 'var(--text-dim)' }}>
                        {reason.desc}
                      </div>
                    </div>
                  </div>
                </label>
              );
            })}
          </div>

          <div className="form-group" style={{ marginBottom: '18px' }}>
            <label className="form-label">Additional Comments (Optional)</label>
            <textarea
              rows={2}
              className="form-control"
              placeholder="Tell us how we can improve..."
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              style={{ resize: 'vertical' }}
            />
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '24px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={restoreToCart}
              onChange={(e) => setRestoreToCart(e.target.checked)}
              style={{ accentColor: 'var(--primary)', width: '16px', height: '16px' }}
            />
            <span style={{ fontSize: '0.85rem', color: 'var(--text-main)', fontWeight: 600 }}>
              Restore cancelled items back into my Shopping Bag
            </span>
          </label>

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <button type="button" onClick={onClose} className="btn btn-secondary btn-sm" style={{ borderRadius: 'var(--radius-full)' }}>
              Keep Order
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn btn-danger btn-sm"
              style={{ borderRadius: 'var(--radius-full)', fontWeight: 700 }}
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
