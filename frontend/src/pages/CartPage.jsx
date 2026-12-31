import React, { useState, useEffect } from 'react';
import { API_BASE, apiFetch } from '../config';
import { getLocalOrders } from '../localStore';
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
  ShieldCheck,
  Bookmark,
  Coins,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import OrderCancelModal from '../components/OrderCancelModal';

const CartPage = ({ onNavigateCheckout, onContinueShopping }) => {
  const {
    cartItems,
    savedForLater,
    itemsCount,
    totalMrp,
    itemsPrice,
    discountAmount,
    catalogDiscount,
    totalSavings,
    shippingPrice,
    taxPrice,
    totalPrice,
    earnedCoins,
    coupon,
    updateQty,
    removeFromCart,
    saveForLater,
    moveToCart,
    removeFromSaved,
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

  const fetchUserOrders = async () => {
    if (!isAuthenticated || !user?.token) return;
    setLoadingOrders(true);
    try {
      const res = await apiFetch(`${API_BASE}/orders/myorders`, {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      const data = await res.json();
      if (data.success) {
        setRecentOrders(data.orders || []);
      } else {
        setRecentOrders(getLocalOrders());
      }
    } catch (e) {
      // Backend unreachable: show orders saved on this device.
      setRecentOrders(getLocalOrders());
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

  const handleOrderCancelledCallback = (updatedOrder) => {
    setRecentOrders((prev) =>
      prev.map((o) => (o._id === updatedOrder._id ? updatedOrder : o))
    );
    setActiveTab('cancellations');
  };

  // Free shipping threshold calculation ($50)
  const freeShippingThreshold = 50;
  const amountToFreeShipping = Math.max(0, freeShippingThreshold - itemsPrice);
  const shippingProgress = Math.min(100, (itemsPrice / freeShippingThreshold) * 100);

  return (
    <div className="animate-fade-in" style={{ padding: '24px 0 60px' }}>
      <div className="container">
        {/* Navigation Tabs (Cart vs Cancellations) */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '24px',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <div
            className="glass-panel"
            style={{
              display: 'flex',
              padding: '4px',
              borderRadius: 'var(--radius-full)',
              gap: '4px',
            }}
          >
            <button
              onClick={() => setActiveTab('cart')}
              style={{
                padding: '8px 20px',
                borderRadius: 'var(--radius-full)',
                border: 'none',
                backgroundColor: activeTab === 'cart' ? 'var(--primary)' : 'transparent',
                color: activeTab === 'cart' ? '#ffffff' : 'var(--text-body)',
                fontWeight: activeTab === 'cart' ? 700 : 500,
                fontSize: '0.88rem',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              Shopping Bag ({itemsCount})
            </button>
            <button
              onClick={() => setActiveTab('cancellations')}
              style={{
                padding: '8px 20px',
                borderRadius: 'var(--radius-full)',
                border: 'none',
                backgroundColor: activeTab === 'cancellations' ? 'var(--primary)' : 'transparent',
                color: activeTab === 'cancellations' ? '#ffffff' : 'var(--text-body)',
                fontWeight: activeTab === 'cancellations' ? 700 : 500,
                fontSize: '0.88rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                transition: 'all 0.2s',
              }}
            >
              <RotateCcw size={14} />
              <span>Orders &amp; Returns ({recentOrders.length})</span>
            </button>
          </div>
        </div>

        {/* Tab 1: Current Shopping Cart View */}
        {activeTab === 'cart' && (
          <>
            {cartItems.length === 0 && savedForLater.length === 0 ? (
              <div
                className="glass-card"
                style={{
                  maxWidth: '560px',
                  margin: '40px auto',
                  padding: '50px 32px',
                  borderRadius: 'var(--radius-xl)',
                  textAlign: 'center',
                }}
              >
                <div
                  style={{
                    width: '80px',
                    height: '80px',
                    borderRadius: '50%',
                    backgroundColor: 'rgba(99, 102, 241, 0.12)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 20px',
                    color: 'var(--primary)',
                  }}
                >
                  <ShoppingBag size={40} />
                </div>
                <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '8px' }}>
                  Your Shopping Bag is Empty
                </h2>
                <p style={{ color: 'var(--text-body)', fontSize: '0.94rem', marginBottom: '24px' }}>
                  Explore trending drops in titanium audio, mechanical esports gear, and health wearables.
                </p>
                <button
                  onClick={onContinueShopping}
                  className="btn btn-primary btn-lg"
                  style={{ borderRadius: 'var(--radius-full)' }}
                >
                  Start Shopping
                </button>
              </div>
            ) : (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))',
                  gap: '28px',
                  alignItems: 'start',
                }}
              >
                {/* Left Column: Free Shipping Bar + Delivery Address + Cart Items */}
                <div style={{ flex: '1 1 600px' }}>
                  {/* Free Shipping Progress Card */}
                  <div
                    className="glass-panel"
                    style={{
                      padding: '16px 20px',
                      borderRadius: 'var(--radius-lg)',
                      marginBottom: '18px',
                      background: 'var(--bg-subtle)',
                      border: '1px solid rgba(16, 185, 129, 0.25)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.86rem', fontWeight: 700 }}>
                        <Truck size={18} color="var(--accent-emerald)" />
                        {amountToFreeShipping === 0 ? (
                          <span style={{ color: 'var(--accent-emerald)' }}>You've got free shipping</span>
                        ) : (
                          <span>Add ${amountToFreeShipping.toFixed(2)} more for free shipping</span>
                        )}
                      </div>
                      <span style={{ fontSize: '0.82rem', fontWeight: 800, fontFamily: 'var(--font-mono)' }}>
                        {Math.round(shippingProgress)}%
                      </span>
                    </div>

                    {/* Progress Track */}
                    <div
                      style={{
                        height: '6px',
                        backgroundColor: 'var(--bg-subtle)',
                        borderRadius: 'var(--radius-full)',
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          height: '100%',
                          width: `${shippingProgress}%`,
                          background: '#059669',
                          transition: 'width 0.4s ease',
                        }}
                      />
                    </div>
                  </div>

                  {/* Cart Items List */}
                  <div
                    className="glass-panel"
                    style={{
                      borderRadius: 'var(--radius-xl)',
                      overflow: 'hidden',
                      marginBottom: '24px',
                    }}
                  >
                    <div style={{ padding: '16px 22px', borderBottom: '1px solid var(--border-subtle)', fontWeight: 700, fontSize: '0.96rem' }}>
                      Items In Bag ({cartItems.length})
                    </div>

                    {cartItems.map((item, index) => {
                      const discountPercent =
                        item.originalPrice && item.originalPrice > item.price
                          ? Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)
                          : null;

                      return (
                        <div
                          key={item.product}
                          style={{
                            padding: '20px 22px',
                            borderBottom: index < cartItems.length - 1 ? '1px solid var(--border-subtle)' : 'none',
                            display: 'grid',
                            gridTemplateColumns: '90px 1fr auto',
                            gap: '20px',
                            alignItems: 'center',
                          }}
                        >
                          {/* Image & Quantity */}
                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
                            <img
                              src={item.image}
                              alt={item.title}
                              style={{
                                width: '74px',
                                height: '74px',
                                objectFit: 'contain',
                                borderRadius: '8px',
                                backgroundColor: 'var(--bg-subtle)',
                                padding: '6px',
                              }}
                            />
                            {/* Stepper */}
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                border: '1px solid var(--border-subtle)',
                                borderRadius: 'var(--radius-sm)',
                                backgroundColor: 'var(--bg-surface)',
                              }}
                            >
                              <button
                                onClick={() => updateQty(item.product, item.qty - 1)}
                                style={{
                                  width: '24px',
                                  height: '24px',
                                  border: 'none',
                                  background: 'none',
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  color: 'var(--text-main)',
                                }}
                              >
                                <Minus size={12} />
                              </button>
                              <span style={{ width: '28px', textAlign: 'center', fontSize: '0.82rem', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
                                {item.qty}
                              </span>
                              <button
                                onClick={() => updateQty(item.product, item.qty + 1)}
                                style={{
                                  width: '24px',
                                  height: '24px',
                                  border: 'none',
                                  background: 'none',
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  color: 'var(--text-main)',
                                }}
                              >
                                <Plus size={12} />
                              </button>
                            </div>
                          </div>

                          {/* Product Details */}
                          <div>
                            <h3 style={{ fontSize: '0.98rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '4px' }}>
                              {item.title}
                            </h3>
                            <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)', marginBottom: '8px' }}>
                              Category: {item.category || 'General'}
                            </div>

                            {/* Price */}
                            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginBottom: '12px' }}>
                              <span style={{ fontSize: '1.2rem', fontWeight: 800, fontFamily: 'var(--font-heading)', color: 'var(--text-main)' }}>
                                ${(item.price * item.qty).toFixed(2)}
                              </span>
                              {item.originalPrice > item.price && (
                                <>
                                  <span style={{ fontSize: '0.84rem', color: 'var(--text-dim)', textDecoration: 'line-through' }}>
                                    ${(item.originalPrice * item.qty).toFixed(2)}
                                  </span>
                                  {discountPercent && (
                                    <span style={{ fontSize: '0.76rem', color: 'var(--accent-rose)', fontWeight: 800 }}>
                                      {discountPercent}% OFF
                                    </span>
                                  )}
                                </>
                              )}
                            </div>

                            {/* Action Buttons */}
                            <div style={{ display: 'flex', gap: '14px' }}>
                              <button
                                onClick={() => saveForLater(item.product)}
                                style={{
                                  background: 'none',
                                  border: 'none',
                                  color: 'var(--text-muted)',
                                  fontSize: '0.8rem',
                                  fontWeight: 600,
                                  cursor: 'pointer',
                                  padding: 0,
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                }}
                              >
                                <Bookmark size={13} /> Save for Later
                              </button>

                              <button
                                onClick={() => removeFromCart(item.product)}
                                style={{
                                  background: 'none',
                                  border: 'none',
                                  color: 'var(--accent-rose)',
                                  fontSize: '0.8rem',
                                  fontWeight: 600,
                                  cursor: 'pointer',
                                  padding: 0,
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                }}
                              >
                                <Trash2 size={13} /> Remove
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Saved for Later Section */}
                  {savedForLater.length > 0 && (
                    <div className="glass-panel" style={{ borderRadius: 'var(--radius-xl)', overflow: 'hidden', padding: '20px 22px' }}>
                      <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '16px' }}>
                        Saved For Later ({savedForLater.length})
                      </h3>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                        {savedForLater.map((item) => (
                          <div
                            key={item.product}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              borderBottom: '1px solid var(--border-subtle)',
                              paddingBottom: '12px',
                              gap: '12px',
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                              <img
                                src={item.image}
                                alt={item.title}
                                style={{ width: '50px', height: '50px', objectFit: 'contain', borderRadius: '6px', backgroundColor: 'var(--bg-subtle)' }}
                              />
                              <div>
                                <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>{item.title}</div>
                                <div style={{ fontSize: '0.86rem', fontWeight: 700, color: 'var(--primary)' }}>${item.price?.toFixed(2)}</div>
                              </div>
                            </div>
                            <div style={{ display: 'flex', gap: '10px' }}>
                              <button onClick={() => moveToCart(item.product)} className="btn btn-secondary btn-sm">
                                Move to Bag
                              </button>
                              <button onClick={() => removeFromSaved(item.product)} className="btn btn-ghost btn-sm" style={{ color: 'var(--accent-rose)' }}>
                                Remove
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Right Column: Sticky Order Summary & Checkout */}
                <div style={{ position: 'sticky', top: '120px' }}>
                  <div
                    className="glass-panel"
                    style={{
                      padding: '24px',
                      borderRadius: 'var(--radius-xl)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '18px',
                    }}
                  >
                    <h3 style={{ fontSize: '1.15rem', fontWeight: 800, borderBottom: '1px solid var(--border-subtle)', paddingBottom: '12px' }}>
                      Order Summary
                    </h3>

                    {/* Promo Code Input */}
                    <div>
                      <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-dim)', marginBottom: '6px' }}>
                        Promo / Gift Code
                      </div>
                      {coupon ? (
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            backgroundColor: 'rgba(16, 185, 129, 0.12)',
                            border: '1px solid rgba(16, 185, 129, 0.3)',
                            padding: '8px 12px',
                            borderRadius: 'var(--radius-md)',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--accent-emerald)', fontWeight: 700, fontSize: '0.86rem' }}>
                            <Tag size={15} />
                            <span>{coupon.code} (20% OFF Applied)</span>
                          </div>
                          <button
                            onClick={removeCoupon}
                            style={{ background: 'none', border: 'none', color: 'var(--accent-rose)', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 700 }}
                          >
                            Remove
                          </button>
                        </div>
                      ) : (
                        <form onSubmit={handleApplyCoupon} style={{ display: 'flex', gap: '8px' }}>
                          <input
                            type="text"
                            placeholder="Enter 'SAVE20'"
                            value={couponInput}
                            onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                            className="form-control"
                            style={{ textTransform: 'uppercase', fontFamily: 'var(--font-mono)', fontSize: '0.85rem' }}
                          />
                          <button type="submit" className="btn btn-secondary btn-sm" style={{ padding: '0 16px' }}>
                            Apply
                          </button>
                        </form>
                      )}
                    </div>

                    {/* Breakdown */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.88rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-body)' }}>
                        <span>Bag Total MRP</span>
                        <span style={{ fontFamily: 'var(--font-mono)' }}>${totalMrp.toFixed(2)}</span>
                      </div>

                      {catalogDiscount > 0 && (
                        <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--accent-emerald)' }}>
                          <span>Catalog Savings</span>
                          <span style={{ fontFamily: 'var(--font-mono)' }}>-${catalogDiscount.toFixed(2)}</span>
                        </div>
                      )}

                      {discountAmount > 0 && (
                        <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--accent-emerald)' }}>
                          <span>Coupon Discount</span>
                          <span style={{ fontFamily: 'var(--font-mono)' }}>-${discountAmount.toFixed(2)}</span>
                        </div>
                      )}

                      <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-body)' }}>
                        <span>Estimated Shipping</span>
                        <span style={{ fontFamily: 'var(--font-mono)' }}>
                          {shippingPrice === 0 ? <strong style={{ color: 'var(--accent-emerald)' }}>FREE</strong> : `$${shippingPrice.toFixed(2)}`}
                        </span>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-body)' }}>
                        <span>Sales Taxes</span>
                        <span style={{ fontFamily: 'var(--font-mono)' }}>${taxPrice.toFixed(2)}</span>
                      </div>

                      <div
                        style={{
                          borderTop: '1px solid var(--border-subtle)',
                          paddingTop: '14px',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'baseline',
                        }}
                      >
                        <span style={{ fontSize: '1.05rem', fontWeight: 800 }}>Final Total</span>
                        <span style={{ fontSize: '1.5rem', fontWeight: 900, fontFamily: 'var(--font-heading)', color: 'var(--primary)' }}>
                          ${totalPrice.toFixed(2)}
                        </span>
                      </div>
                    </div>

                    {/* SuperCoins Reward Box */}
                    <div
                      style={{
                        backgroundColor: 'rgba(245, 158, 11, 0.1)',
                        border: '1px solid rgba(245, 158, 11, 0.25)',
                        padding: '10px 14px',
                        borderRadius: 'var(--radius-md)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        fontSize: '0.82rem',
                        color: '#f59e0b',
                        fontWeight: 600,
                      }}
                    >
                      <Coins size={16} />
                      <span>You will earn +{earnedCoins} SuperCoins on this order!</span>
                    </div>

                    {/* Checkout Button */}
                    <button
                      onClick={onNavigateCheckout}
                      disabled={cartItems.length === 0}
                      className="btn btn-primary btn-lg"
                      style={{
                        borderRadius: 'var(--radius-full)',
                        width: '100%',
                        fontWeight: 800,
                        gap: '10px',
                      }}
                    >
                      <span>Proceed to Checkout</span>
                      <ArrowRight size={18} />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* Tab 2: Orders, Tracking & Cancellation Hub */}
        {activeTab === 'cancellations' && (
          <div className="glass-panel" style={{ padding: '28px', borderRadius: 'var(--radius-xl)' }}>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '20px' }}>
              Your Orders &amp; Cancellation Hub
            </h2>

            {loadingOrders ? (
              <div className="skeleton" style={{ height: '200px', borderRadius: 'var(--radius-lg)' }} />
            ) : recentOrders.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-dim)' }}>
                <Package size={48} style={{ marginBottom: '12px' }} />
                <p>No orders found yet. Place your first order to track or manage cancellations here.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                {recentOrders.map((ord) => (
                  <div
                    key={ord._id}
                    className="glass-card"
                    style={{
                      padding: '20px',
                      borderRadius: 'var(--radius-lg)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '14px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                      <div>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>Order ID: </span>
                        <strong style={{ fontFamily: 'var(--font-mono)' }}>#{ord._id.slice(-8).toUpperCase()}</strong>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)', marginLeft: '12px' }}>
                          Placed on {new Date(ord.createdAt).toLocaleDateString()}
                        </span>
                      </div>

                      <span
                        className="badge"
                        style={{
                          backgroundColor:
                            ord.status === 'Cancelled'
                              ? 'rgba(244, 63, 94, 0.15)'
                              : ord.status === 'Delivered'
                              ? 'rgba(16, 185, 129, 0.15)'
                              : 'rgba(99, 102, 241, 0.15)',
                          color:
                            ord.status === 'Cancelled'
                              ? 'var(--accent-rose)'
                              : ord.status === 'Delivered'
                              ? 'var(--accent-emerald)'
                              : 'var(--primary)',
                          fontSize: '0.78rem',
                          padding: '4px 10px',
                          borderRadius: 'var(--radius-full)',
                        }}
                      >
                        {ord.status}
                      </span>
                    </div>

                    {/* Order items preview */}
                    <div style={{ display: 'flex', gap: '12px', overflowX: 'auto', padding: '6px 0' }}>
                      {ord.orderItems?.map((it, idx) => (
                        <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: '160px' }}>
                          <img
                            src={it.image}
                            alt={it.title}
                            style={{ width: '42px', height: '42px', objectFit: 'contain', borderRadius: '6px', backgroundColor: 'var(--bg-subtle)' }}
                          />
                          <div style={{ fontSize: '0.82rem' }}>
                            <div style={{ fontWeight: 600, maxWidth: '120px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {it.title}
                            </div>
                            <div style={{ color: 'var(--text-dim)' }}>Qty: {it.qty}</div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-subtle)', paddingTop: '12px' }}>
                      <span style={{ fontSize: '0.96rem', fontWeight: 800 }}>
                        Total: ${ord.totalPrice?.toFixed(2)}
                      </span>

                      {ord.status !== 'Delivered' && ord.status !== 'Cancelled' && (
                        <button
                          onClick={() => setSelectedOrderForCancel(ord)}
                          className="btn btn-danger btn-sm"
                          style={{ borderRadius: 'var(--radius-full)' }}
                        >
                          Cancel Order
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Cancellation Modal */}
      {selectedOrderForCancel && (
        <OrderCancelModal
          order={selectedOrderForCancel}
          onClose={() => setSelectedOrderForCancel(null)}
          onOrderCancelled={handleOrderCancelledCallback}
        />
      )}
    </div>
  );
};

export default CartPage;
