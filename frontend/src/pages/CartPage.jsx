import React, { useState, useEffect } from 'react';
import {
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ShoppingBag,
  Tag,
  Check,
  Percent,
  Truck,
  ArrowLeft,
  AlertTriangle,
  RotateCcw,
  Package,
  Clock,
  CheckCircle2,
  XCircle,
  HelpCircle,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import OrderCancelModal from '../components/OrderCancelModal';

const CartPage = ({ onNavigateCheckout, onContinueShopping }) => {
  const {
    cartItems,
    itemsCount,
    itemsPrice,
    discountAmount,
    shippingPrice,
    taxPrice,
    totalPrice,
    coupon,
    updateQty,
    removeFromCart,
    applyCoupon,
    removeCoupon,
  } = useCart();

  const { user, isAuthenticated } = useAuth();
  const { addToast } = useToast();

  const [activeTab, setActiveTab] = useState('cart'); // 'cart' | 'cancellations'
  const [couponInput, setCouponInput] = useState('');
  const [recentOrders, setRecentOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [selectedOrderForCancel, setSelectedOrderForCancel] = useState(null);

  const freeShippingThreshold = 100;
  const progressToFreeShipping = Math.min(100, (itemsPrice / freeShippingThreshold) * 100);
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - itemsPrice);

  const fetchUserOrders = async () => {
    if (!isAuthenticated || !user?.token) return;
    setLoadingOrders(true);
    try {
      const res = await fetch('http://localhost:5000/api/orders/myorders', {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      const data = await res.json();
      if (data.success) {
        setRecentOrders(data.orders || []);
      }
    } catch (e) {
      // silent
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    fetchUserOrders();
  }, [isAuthenticated, user]);

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const res = applyCoupon(couponInput);
    if (res.success) {
      addToast(res.message, 'success');
      setCouponInput('');
    } else {
      addToast(res.message, 'error');
    }
  };

  // Find active orders that can be cancelled (e.g. Pending, Processing, Shipped)
  const activeOrders = recentOrders.filter(
    (o) => o.status !== 'Delivered' && o.status !== 'Cancelled'
  );

  const handleOrderCancelledCallback = (updatedOrder) => {
    setRecentOrders((prev) =>
      prev.map((o) => (o._id === updatedOrder._id ? updatedOrder : o))
    );
    // Switch to cart or refresh
    setActiveTab('cancellations');
  };

  return (
    <div className="container animate-fade-in" style={{ padding: '40px 24px' }}>
      {/* Top Header & Section Tabs */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
          marginBottom: '28px',
        }}
      >
        <div>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 800, marginBottom: '4px' }}>
            Shopping Cart & Order Management
          </h1>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            Manage your active items, apply discounts, or cancel and modify recent orders
          </p>
        </div>

        {/* View Switcher Tabs */}
        <div style={{ display: 'flex', gap: '8px', background: 'rgba(255, 255, 255, 0.04)', padding: '4px', borderRadius: 'var(--radius-md)' }}>
          <button
            onClick={() => setActiveTab('cart')}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: 'none',
              background: activeTab === 'cart' ? 'var(--primary-gradient)' : 'transparent',
              color: activeTab === 'cart' ? '#ffffff' : 'var(--text-muted)',
              fontWeight: 600,
              fontSize: '0.88rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.15s ease',
            }}
          >
            <ShoppingBag size={16} />
            <span>Active Cart ({itemsCount})</span>
          </button>

          <button
            onClick={() => setActiveTab('cancellations')}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: 'none',
              background: activeTab === 'cancellations' ? 'var(--primary-gradient)' : 'transparent',
              color: activeTab === 'cancellations' ? '#ffffff' : 'var(--text-muted)',
              fontWeight: 600,
              fontSize: '0.88rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.15s ease',
            }}
          >
            <RotateCcw size={16} />
            <span>Order Cancellation ({activeOrders.length})</span>
          </button>
        </div>
      </div>

      {/* Active Orders Cancellation Quick Banner (shown if any active order exists) */}
      {activeOrders.length > 0 && activeTab === 'cart' && (
        <div
          className="glass-panel"
          style={{
            padding: '16px 20px',
            borderRadius: '16px',
            marginBottom: '28px',
            background: 'rgba(244, 63, 94, 0.08)',
            border: '1px solid rgba(244, 63, 94, 0.25)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '14px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <AlertTriangle size={20} color="#fb7185" />
            <div>
              <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#ffffff' }}>
                You have {activeOrders.length} active order in progress (#{activeOrders[0]._id.slice(-6)})
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Placed for ${activeOrders[0].totalPrice.toFixed(2)} • Status: <strong style={{ color: 'var(--primary-500)' }}>{activeOrders[0].status}</strong>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={() => setSelectedOrderForCancel(activeOrders[0])}
              className="btn btn-danger btn-sm"
              style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <RotateCcw size={14} />
              <span>Cancel Order</span>
            </button>
            <button
              onClick={() => setActiveTab('cancellations')}
              className="btn btn-secondary btn-sm"
            >
              View Details
            </button>
          </div>
        </div>
      )}

      {/* Tab 1: Current Shopping Cart View */}
      {activeTab === 'cart' && (
        <>
          {cartItems.length === 0 ? (
            <div
              className="glass-panel animate-fade-in"
              style={{
                maxWidth: '540px',
                margin: '40px auto',
                padding: '50px 32px',
                borderRadius: '24px',
                textAlign: 'center',
              }}
            >
              <div
                style={{
                  width: '80px',
                  height: '80px',
                  borderRadius: '50%',
                  background: 'rgba(99, 102, 241, 0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 20px',
                }}
              >
                <ShoppingBag size={40} color="var(--primary-500)" />
              </div>
              <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '10px' }}>
                Your Cart is Currently Empty
              </h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '28px', lineHeight: 1.6 }}>
                Explore our catalog of titanium smartwatches, ANC headphones, and gaming gear. If you recently cancelled an order, you can review details in the Order Cancellation tab!
              </p>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
                <button
                  onClick={onContinueShopping}
                  className="btn btn-primary btn-lg"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
                >
                  <span>Start Shopping</span>
                  <ArrowRight size={18} />
                </button>
                {activeOrders.length > 0 && (
                  <button
                    onClick={() => setActiveTab('cancellations')}
                    className="btn btn-secondary btn-lg"
                  >
                    View Active Orders
                  </button>
                )}
              </div>
            </div>
          ) : (
            <>
              {/* Free Shipping Progress Bar */}
              <div
                className="glass-panel"
                style={{
                  padding: '16px 20px',
                  borderRadius: '16px',
                  marginBottom: '32px',
                  background: 'rgba(99, 102, 241, 0.05)',
                  border: '1px solid rgba(99, 102, 241, 0.2)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                  <Truck size={18} color="var(--primary-500)" />
                  <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>
                    {remainingForFreeShipping === 0 ? (
                      <strong style={{ color: 'var(--accent-emerald)' }}>
                        🎉 You've unlocked FREE Express Delivery!
                      </strong>
                    ) : (
                      <>
                        Add <strong style={{ color: '#ffffff' }}>${remainingForFreeShipping.toFixed(2)}</strong> more to get <strong>FREE Express Delivery!</strong>
                      </>
                    )}
                  </span>
                </div>
                <div
                  style={{
                    height: '8px',
                    backgroundColor: 'rgba(255, 255, 255, 0.08)',
                    borderRadius: '4px',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      width: `${progressToFreeShipping}%`,
                      background: 'linear-gradient(90deg, #6366f1 0%, #10b981 100%)',
                      transition: 'width 0.4s ease',
                    }}
                  />
                </div>
              </div>

              {/* Main Grid: Items List + Order Summary */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                  gap: '36px',
                  alignItems: 'start',
                }}
              >
                {/* Cart Items List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {cartItems.map((item) => (
                    <div
                      key={item.product}
                      className="glass-panel"
                      style={{
                        padding: '18px 22px',
                        borderRadius: '16px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '20px',
                        flexWrap: 'wrap',
                      }}
                    >
                      {/* Product Thumbnail */}
                      <img
                        src={item.image}
                        alt={item.title}
                        style={{
                          width: '84px',
                          height: '84px',
                          borderRadius: '12px',
                          objectFit: 'cover',
                          backgroundColor: '#070a12',
                        }}
                      />

                      {/* Title & Category */}
                      <div style={{ flex: 1, minWidth: '180px' }}>
                        <span style={{ fontSize: '0.75rem', color: 'var(--accent-cyan)', textTransform: 'uppercase', fontWeight: 700 }}>
                          {item.category || 'Product'}
                        </span>
                        <h3 style={{ fontSize: '1.05rem', fontWeight: 700, margin: '2px 0 6px', color: '#ffffff' }}>
                          {item.title}
                        </h3>
                        <div style={{ fontSize: '0.9rem', color: 'var(--text-dim)' }}>
                          Unit: <strong style={{ color: '#ffffff' }}>${item.price.toFixed(2)}</strong>
                        </div>
                      </div>

                      {/* Quantity Controls */}
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          background: 'rgba(255, 255, 255, 0.05)',
                          border: '1px solid var(--border-subtle)',
                          borderRadius: '10px',
                        }}
                      >
                        <button
                          onClick={() => updateQty(item.product, item.qty - 1)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#ffffff',
                            padding: '6px 12px',
                            cursor: 'pointer',
                          }}
                        >
                          <Minus size={14} />
                        </button>
                        <span style={{ padding: '0 8px', fontWeight: 700, fontSize: '0.9rem' }}>{item.qty}</span>
                        <button
                          onClick={() => updateQty(item.product, item.qty + 1)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#ffffff',
                            padding: '6px 12px',
                            cursor: 'pointer',
                          }}
                        >
                          <Plus size={14} />
                        </button>
                      </div>

                      {/* Item Total Price */}
                      <div style={{ minWidth: '80px', textAlign: 'right' }}>
                        <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#ffffff' }}>
                          ${(item.qty * item.price).toFixed(2)}
                        </div>
                      </div>

                      {/* Remove Button */}
                      <button
                        onClick={() => removeFromCart(item.product)}
                        style={{
                          background: 'rgba(244, 63, 94, 0.1)',
                          border: 'none',
                          color: '#fb7185',
                          padding: '8px',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          transition: 'all 0.15s ease',
                        }}
                        title="Remove from cart"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Order Summary & Coupon Panel */}
                <div
                  className="glass-panel"
                  style={{
                    padding: '28px',
                    borderRadius: '20px',
                    position: 'sticky',
                    top: '110px',
                  }}
                >
                  <h3 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '20px' }}>
                    Order Summary
                  </h3>

                  {/* Coupon Input */}
                  <div style={{ marginBottom: '24px' }}>
                    <form onSubmit={handleApplyCoupon} style={{ display: 'flex', gap: '8px' }}>
                      <div style={{ position: 'relative', flex: 1 }}>
                        <Tag size={16} color="var(--text-dim)" style={{ position: 'absolute', left: '12px', top: '12px' }} />
                        <input
                          type="text"
                          placeholder="Coupon (try SAVE20)"
                          value={couponInput}
                          onChange={(e) => setCouponInput(e.target.value)}
                          className="form-control"
                          style={{ paddingLeft: '38px', paddingRight: '8px', fontSize: '0.85rem' }}
                        />
                      </div>
                      <button type="submit" className="btn btn-secondary btn-sm" style={{ padding: '0 16px' }}>
                        Apply
                      </button>
                    </form>

                    {coupon && (
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          marginTop: '10px',
                          padding: '8px 12px',
                          borderRadius: '8px',
                          background: 'rgba(16, 185, 129, 0.12)',
                          border: '1px solid rgba(16, 185, 129, 0.3)',
                        }}
                      >
                        <span style={{ fontSize: '0.82rem', color: '#6ee7b7', fontWeight: 600 }}>
                          ✓ {coupon.code} ({coupon.percentage}% OFF applied)
                        </span>
                        <button
                          onClick={removeCoupon}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: 'var(--text-dim)',
                            cursor: 'pointer',
                            fontSize: '0.75rem',
                            textDecoration: 'underline',
                          }}
                        >
                          Remove
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Price Breakdown */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.92rem', color: 'var(--text-muted)' }}>
                      <span>Items Subtotal</span>
                      <span style={{ color: '#ffffff', fontWeight: 600 }}>${itemsPrice.toFixed(2)}</span>
                    </div>

                    {discountAmount > 0 && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.92rem', color: 'var(--accent-emerald)' }}>
                        <span>Discount ({coupon?.code})</span>
                        <span>-${discountAmount.toFixed(2)}</span>
                      </div>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.92rem', color: 'var(--text-muted)' }}>
                      <span>Express Delivery</span>
                      <span style={{ color: shippingPrice === 0 ? 'var(--accent-emerald)' : '#ffffff', fontWeight: 600 }}>
                        {shippingPrice === 0 ? 'FREE' : `$${shippingPrice.toFixed(2)}`}
                      </span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.92rem', color: 'var(--text-muted)' }}>
                      <span>Estimated Tax (8%)</span>
                      <span style={{ color: '#ffffff', fontWeight: 600 }}>${taxPrice.toFixed(2)}</span>
                    </div>

                    <div
                      style={{
                        borderTop: '1px solid var(--border-subtle)',
                        paddingTop: '16px',
                        marginTop: '4px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'baseline',
                      }}
                    >
                      <span style={{ fontSize: '1.1rem', fontWeight: 700 }}>Total Order</span>
                      <span style={{ fontSize: '1.8rem', fontWeight: 800, color: '#ffffff' }}>
                        ${totalPrice.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  {/* Checkout Button */}
                  <button
                    onClick={onNavigateCheckout}
                    className="btn btn-primary btn-lg"
                    style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                  >
                    <span>Proceed to Checkout</span>
                    <ArrowRight size={18} />
                  </button>
                </div>
              </div>
            </>
          )}
        </>
      )}

      {/* Tab 2: Order Cancellation & Management View */}
      {activeTab === 'cancellations' && (
        <div className="animate-fade-in">
          <div
            className="glass-panel"
            style={{
              padding: '24px',
              borderRadius: '20px',
              marginBottom: '28px',
              background: 'rgba(99, 102, 241, 0.05)',
              border: '1px solid rgba(99, 102, 241, 0.2)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
              <RotateCcw size={22} color="var(--primary-500)" />
              <h2 style={{ fontSize: '1.3rem', fontWeight: 800 }}>Order Cancellation Policy & Options</h2>
            </div>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
              You can cancel any in-progress order (Pending, Processing, or Shipped) directly from here. If payment was made, your full demo refund is instantly approved and processed. You can also choose to move cancelled items back into your active shopping cart for quick editing!
            </p>
          </div>

          {!isAuthenticated ? (
            <div className="glass-panel" style={{ padding: '40px 24px', textAlign: 'center', borderRadius: '20px' }}>
              <p style={{ color: 'var(--text-muted)', marginBottom: '16px' }}>
                Please sign in to view and cancel your placed orders.
              </p>
            </div>
          ) : loadingOrders ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {[1, 2].map((i) => (
                <div key={i} className="skeleton" style={{ height: '140px', borderRadius: '16px' }} />
              ))}
            </div>
          ) : recentOrders.length === 0 ? (
            <div className="glass-panel" style={{ padding: '60px 24px', textAlign: 'center', borderRadius: '20px' }}>
              <Package size={44} color="var(--text-dim)" style={{ marginBottom: '12px' }} />
              <h3 style={{ fontSize: '1.2rem', marginBottom: '6px' }}>No Orders Found</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                You have not placed any orders yet. Once placed, you can track or cancel orders right here.
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {recentOrders.map((order) => {
                const isCancellable = order.status !== 'Delivered' && order.status !== 'Cancelled';
                const isCancelled = order.status === 'Cancelled';

                return (
                  <div
                    key={order._id}
                    className="glass-panel"
                    style={{
                      padding: '24px',
                      borderRadius: '18px',
                      border: isCancelled
                        ? '1px solid rgba(244, 63, 94, 0.3)'
                        : isCancellable
                        ? '1px solid rgba(99, 102, 241, 0.3)'
                        : '1px solid var(--border-subtle)',
                    }}
                  >
                    {/* Header Bar */}
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '12px',
                        paddingBottom: '16px',
                        borderBottom: '1px solid var(--border-subtle)',
                        marginBottom: '16px',
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span style={{ fontSize: '0.95rem', fontWeight: 800, color: '#ffffff' }}>
                            Order #{order._id.slice(-8)}
                          </span>
                          <span
                            className={`badge ${
                              isCancelled
                                ? 'badge-sale'
                                : order.status === 'Delivered'
                                ? 'badge-success'
                                : 'badge-primary'
                            }`}
                          >
                            {order.status}
                          </span>
                          {order.refundStatus === 'REFUNDED' && (
                            <span className="badge badge-success" style={{ fontSize: '0.7rem' }}>
                              ✓ REFUNDED
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)', marginTop: '4px' }}>
                          Placed on {new Date(order.createdAt).toLocaleDateString()} at {new Date(order.createdAt).toLocaleTimeString()}
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#ffffff' }}>
                            ${order.totalPrice.toFixed(2)}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            {order.isPaid ? `Paid via ${order.paymentMethod}` : 'Unpaid'}
                          </div>
                        </div>

                        {/* Order Cancellation Action Button */}
                        {isCancellable ? (
                          <button
                            onClick={() => setSelectedOrderForCancel(order)}
                            className="btn btn-danger btn-sm"
                            style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                          >
                            <XCircle size={15} />
                            <span>Cancel Order</span>
                          </button>
                        ) : isCancelled ? (
                          <div
                            style={{
                              padding: '6px 12px',
                              borderRadius: '8px',
                              background: 'rgba(244, 63, 94, 0.12)',
                              color: '#fb7185',
                              fontSize: '0.8rem',
                              fontWeight: 600,
                            }}
                          >
                            Cancelled on {new Date(order.cancelledAt || order.updatedAt).toLocaleDateString()}
                          </div>
                        ) : (
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>
                            Delivered (Non-cancellable)
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Cancellation Reason Info Callout (if already cancelled) */}
                    {isCancelled && (
                      <div
                        style={{
                          padding: '12px 16px',
                          borderRadius: '10px',
                          background: 'rgba(244, 63, 94, 0.08)',
                          border: '1px solid rgba(244, 63, 94, 0.2)',
                          marginBottom: '16px',
                          fontSize: '0.84rem',
                        }}
                      >
                        <strong style={{ color: '#fb7185' }}>Cancellation Reason:</strong>{' '}
                        <span style={{ color: '#f8fafc' }}>{order.cancellationReason || 'Requested by customer'}</span>
                        {order.cancellationComments && (
                          <p style={{ color: 'var(--text-muted)', fontSize: '0.78rem', marginTop: '4px' }}>
                            Note: "{order.cancellationComments}"
                          </p>
                        )}
                      </div>
                    )}

                    {/* Items List */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {order.orderItems.map((item, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <img src={item.image} alt={item.title} style={{ width: '42px', height: '42px', borderRadius: '8px', objectFit: 'cover' }} />
                            <div>
                              <div style={{ fontSize: '0.88rem', fontWeight: 600, color: '#ffffff' }}>{item.title}</div>
                              <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>Qty: {item.qty} × ${item.price.toFixed(2)}</div>
                            </div>
                          </div>
                          <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>
                            ${(item.qty * item.price).toFixed(2)}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Reusable Order Cancellation Modal with options */}
      <OrderCancelModal
        order={selectedOrderForCancel}
        isOpen={!!selectedOrderForCancel}
        onClose={() => setSelectedOrderForCancel(null)}
        onOrderCancelled={handleOrderCancelledCallback}
      />
    </div>
  );
};

export default CartPage;
