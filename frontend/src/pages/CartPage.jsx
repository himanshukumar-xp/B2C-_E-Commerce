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
  ShieldCheck,
  Bookmark,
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

  const activeOrders = recentOrders.filter(
    (o) => o.status !== 'Delivered' && o.status !== 'Cancelled'
  );

  const handleOrderCancelledCallback = (updatedOrder) => {
    setRecentOrders((prev) =>
      prev.map((o) => (o._id === updatedOrder._id ? updatedOrder : o))
    );
    setActiveTab('cancellations');
  };

  return (
    <div style={{ backgroundColor: '#f1f2f4', minHeight: '85vh', padding: '16px 0 40px' }}>
      <div className="container">
        {/* View Switcher: Cart vs Order Cancellations */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '16px',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={() => setActiveTab('cart')}
              style={{
                padding: '8px 20px',
                borderRadius: '4px',
                border: 'none',
                backgroundColor: activeTab === 'cart' ? '#2874f0' : '#ffffff',
                color: activeTab === 'cart' ? '#ffffff' : '#212121',
                fontWeight: 700,
                fontSize: '0.88rem',
                cursor: 'pointer',
                boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
              }}
            >
              My Cart ({itemsCount})
            </button>
            <button
              onClick={() => setActiveTab('cancellations')}
              style={{
                padding: '8px 20px',
                borderRadius: '4px',
                border: 'none',
                backgroundColor: activeTab === 'cancellations' ? '#2874f0' : '#ffffff',
                color: activeTab === 'cancellations' ? '#ffffff' : '#212121',
                fontWeight: 700,
                fontSize: '0.88rem',
                cursor: 'pointer',
                boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <RotateCcw size={14} />
              <span>Cancellations & Orders ({recentOrders.length})</span>
            </button>
          </div>
        </div>

        {/* Tab 1: Current Shopping Cart View */}
        {activeTab === 'cart' && (
          <>
            {cartItems.length === 0 && savedForLater.length === 0 ? (
              <div
                style={{
                  backgroundColor: '#ffffff',
                  maxWidth: '600px',
                  margin: '40px auto',
                  padding: '50px 32px',
                  borderRadius: '4px',
                  textAlign: 'center',
                  boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
                  border: '1px solid #e5e7eb',
                }}
              >
                <div
                  style={{
                    width: '80px',
                    height: '80px',
                    borderRadius: '50%',
                    backgroundColor: '#eff6ff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 20px',
                  }}
                >
                  <ShoppingBag size={40} color="#2874f0" />
                </div>
                <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#212121', marginBottom: '8px' }}>
                  Your Cart is Empty!
                </h2>
                <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '24px' }}>
                  Explore top deals on ANC headphones, smartwatches, and electronics.
                </p>
                <button
                  onClick={onContinueShopping}
                  className="btn btn-primary btn-lg"
                  style={{ borderRadius: '2px', fontWeight: 700 }}
                >
                  Shop Now
                </button>
              </div>
            ) : (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 360px',
                  gap: '16px',
                  alignItems: 'start',
                }}
              >
                {/* Left Column: Delivery Address + Items List + Saved for Later */}
                <div>
                  {/* Delivery Address Preview Bar */}
                  <div
                    style={{
                      backgroundColor: '#ffffff',
                      border: '1px solid #e5e7eb',
                      borderRadius: '4px',
                      padding: '14px 20px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '12px',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '0.82rem', color: '#878787' }}>
                        Deliver to:
                      </div>
                      <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#212121' }}>
                        {user?.name || 'Alex Johnson'}, {user?.address?.postalCode || '98101'}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                        {user?.address?.street || '100 Market Street, Suite 400'}
                      </div>
                    </div>

                    <button
                      onClick={onNavigateCheckout}
                      style={{
                        backgroundColor: '#ffffff',
                        border: '1px solid #2874f0',
                        color: '#2874f0',
                        fontWeight: 700,
                        fontSize: '0.84rem',
                        padding: '6px 14px',
                        borderRadius: '2px',
                        cursor: 'pointer',
                      }}
                    >
                      Change
                    </button>
                  </div>

                  {/* Cart Items List */}
                  <div
                    style={{
                      backgroundColor: '#ffffff',
                      border: '1px solid #e5e7eb',
                      borderRadius: '4px',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                      marginBottom: '16px',
                    }}
                  >
                    {cartItems.map((item, index) => {
                      const discountPercent =
                        item.originalPrice && item.originalPrice > item.price
                          ? Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)
                          : null;

                      return (
                        <div
                          key={item.product}
                          style={{
                            padding: '20px',
                            borderBottom: index < cartItems.length - 1 ? '1px solid #f1f5f9' : 'none',
                            display: 'grid',
                            gridTemplateColumns: '100px 1fr 180px',
                            gap: '20px',
                            alignItems: 'start',
                          }}
                        >
                          {/* Image & Stepper */}
                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                            <img
                              src={item.image}
                              alt={item.title}
                              style={{ width: '80px', height: '80px', objectFit: 'contain' }}
                            />

                            {/* Quantity Stepper (Flipkart Style) */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <button
                                onClick={() => updateQty(item.product, item.qty - 1)}
                                style={{
                                  width: '28px',
                                  height: '28px',
                                  borderRadius: '50%',
                                  border: '1px solid #c2c2c2',
                                  backgroundColor: '#ffffff',
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  fontWeight: 700,
                                }}
                              >
                                -
                              </button>
                              <span
                                style={{
                                  width: '36px',
                                  height: '26px',
                                  border: '1px solid #c2c2c2',
                                  borderRadius: '2px',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  fontSize: '0.85rem',
                                  fontWeight: 700,
                                }}
                              >
                                {item.qty}
                              </span>
                              <button
                                onClick={() => updateQty(item.product, item.qty + 1)}
                                style={{
                                  width: '28px',
                                  height: '28px',
                                  borderRadius: '50%',
                                  border: '1px solid #c2c2c2',
                                  backgroundColor: '#ffffff',
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  fontWeight: 700,
                                }}
                              >
                                +
                              </button>
                            </div>
                          </div>

                          {/* Product Details */}
                          <div>
                            <h3 style={{ fontSize: '0.96rem', fontWeight: 600, color: '#212121', marginBottom: '4px' }}>
                              {item.title}
                            </h3>
                            <div style={{ fontSize: '0.78rem', color: '#878787', marginBottom: '8px' }}>
                              Seller: Official Nexus Retail
                              <span className="assured-badge" style={{ marginLeft: '8px', fontSize: '0.65rem' }}>
                                Assured
                              </span>
                            </div>

                            {/* Pricing */}
                            <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', marginBottom: '14px' }}>
                              <span style={{ fontSize: '1.2rem', fontWeight: 800, color: '#212121' }}>
                                ${(item.price * item.qty).toFixed(2)}
                              </span>
                              {item.originalPrice > item.price && (
                                <>
                                  <span style={{ fontSize: '0.85rem', color: '#878787', textDecoration: 'line-through' }}>
                                    ${(item.originalPrice * item.qty).toFixed(2)}
                                  </span>
                                  {discountPercent && (
                                    <span style={{ fontSize: '0.85rem', color: '#388e3c', fontWeight: 700 }}>
                                      {discountPercent}% Off
                                    </span>
                                  )}
                                </>
                              )}
                            </div>

                            {/* Action Links */}
                            <div style={{ display: 'flex', gap: '20px' }}>
                              <button
                                onClick={() => saveForLater(item.product)}
                                style={{
                                  background: 'none',
                                  border: 'none',
                                  color: '#212121',
                                  fontWeight: 700,
                                  fontSize: '0.85rem',
                                  cursor: 'pointer',
                                }}
                                onMouseEnter={(e) => e.currentTarget.style.color = '#2874f0'}
                                onMouseLeave={(e) => e.currentTarget.style.color = '#212121'}
                              >
                                SAVE FOR LATER
                              </button>

                              <button
                                onClick={() => removeFromCart(item.product)}
                                style={{
                                  background: 'none',
                                  border: 'none',
                                  color: '#212121',
                                  fontWeight: 700,
                                  fontSize: '0.85rem',
                                  cursor: 'pointer',
                                }}
                                onMouseEnter={(e) => e.currentTarget.style.color = '#e11d48'}
                                onMouseLeave={(e) => e.currentTarget.style.color = '#212121'}
                              >
                                REMOVE
                              </button>
                            </div>
                          </div>

                          {/* Delivery Estimate */}
                          <div style={{ textAlign: 'right', fontSize: '0.82rem', color: '#212121' }}>
                            <div>Delivery by <strong>Tomorrow</strong></div>
                            <div style={{ color: '#388e3c', fontWeight: 600 }}>Free Delivery</div>
                          </div>
                        </div>
                      );
                    })}

                    {/* Place Order CTA Row */}
                    <div
                      style={{
                        padding: '16px 24px',
                        display: 'flex',
                        justifyContent: 'flex-end',
                        borderTop: '1px solid #f1f5f9',
                        boxShadow: '0 -2px 10px rgba(0,0,0,0.04)',
                        backgroundColor: '#ffffff',
                      }}
                    >
                      <button
                        onClick={onNavigateCheckout}
                        disabled={cartItems.length === 0}
                        className="btn btn-buy-now btn-lg"
                        style={{
                          borderRadius: '2px',
                          padding: '12px 36px',
                          fontWeight: 800,
                        }}
                      >
                        PLACE ORDER
                      </button>
                    </div>
                  </div>

                  {/* Flipkart Saved for Later Section */}
                  {savedForLater.length > 0 && (
                    <div
                      style={{
                        backgroundColor: '#ffffff',
                        border: '1px solid #e5e7eb',
                        borderRadius: '4px',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                        marginBottom: '20px',
                      }}
                    >
                      <div
                        style={{
                          padding: '14px 20px',
                          borderBottom: '1px solid #f1f5f9',
                          fontWeight: 700,
                          fontSize: '0.98rem',
                          color: '#212121',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                        }}
                      >
                        <Bookmark size={16} color="#2874f0" />
                        <span>Saved For Later ({savedForLater.length})</span>
                      </div>

                      {savedForLater.map((item, index) => (
                        <div
                          key={item.product}
                          style={{
                            padding: '18px 20px',
                            borderBottom: index < savedForLater.length - 1 ? '1px solid #f1f5f9' : 'none',
                            display: 'grid',
                            gridTemplateColumns: '80px 1fr 140px',
                            gap: '16px',
                            alignItems: 'center',
                          }}
                        >
                          <img
                            src={item.image}
                            alt=""
                            style={{ width: '70px', height: '70px', objectFit: 'contain' }}
                          />

                          <div>
                            <div style={{ fontSize: '0.92rem', fontWeight: 600, color: '#212121', marginBottom: '4px' }}>
                              {item.title}
                            </div>
                            <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#212121', marginBottom: '8px' }}>
                              ${item.price.toFixed(2)}
                            </div>
                            <div style={{ display: 'flex', gap: '16px' }}>
                              <button
                                onClick={() => moveToCart(item.product)}
                                style={{
                                  background: 'none',
                                  border: 'none',
                                  color: '#2874f0',
                                  fontWeight: 700,
                                  fontSize: '0.85rem',
                                  cursor: 'pointer',
                                }}
                              >
                                MOVE TO CART
                              </button>
                              <button
                                onClick={() => removeFromSaved(item.product)}
                                style={{
                                  background: 'none',
                                  border: 'none',
                                  color: '#e11d48',
                                  fontWeight: 700,
                                  fontSize: '0.85rem',
                                  cursor: 'pointer',
                                }}
                              >
                                REMOVE
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Right Column: Sticky Price Details Card (Flipkart Style) */}
                <div style={{ position: 'sticky', top: '130px' }}>
                  {/* Coupon Code Box */}
                  <div
                    style={{
                      backgroundColor: '#ffffff',
                      border: '1px solid #e5e7eb',
                      borderRadius: '4px',
                      padding: '14px 18px',
                      marginBottom: '12px',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                    }}
                  >
                    <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#212121', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Tag size={15} color="#2874f0" />
                      <span>Apply Coupon Code</span>
                    </div>

                    {coupon ? (
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          backgroundColor: '#f0fdf4',
                          border: '1px dashed #16a34a',
                          padding: '8px 12px',
                          borderRadius: '4px',
                        }}
                      >
                        <div>
                          <span style={{ fontWeight: 800, color: '#16a34a', fontSize: '0.88rem' }}>{coupon.code}</span>
                          <span style={{ fontSize: '0.76rem', color: '#15803d', display: 'block' }}>20% discount applied</span>
                        </div>
                        <button
                          onClick={removeCoupon}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#e11d48',
                            fontSize: '0.78rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                          }}
                        >
                          REMOVE
                        </button>
                      </div>
                    ) : (
                      <form onSubmit={handleApplyCoupon} style={{ display: 'flex', gap: '6px' }}>
                        <input
                          type="text"
                          placeholder="Enter coupon code (SAVE20)"
                          value={couponInput}
                          onChange={(e) => setCouponInput(e.target.value)}
                          style={{
                            flex: 1,
                            padding: '7px 10px',
                            border: '1px solid #d1d5db',
                            borderRadius: '2px',
                            fontSize: '0.84rem',
                            outline: 'none',
                          }}
                        />
                        <button
                          type="submit"
                          style={{
                            backgroundColor: '#2874f0',
                            color: '#ffffff',
                            border: 'none',
                            fontWeight: 700,
                            fontSize: '0.82rem',
                            padding: '0 14px',
                            borderRadius: '2px',
                            cursor: 'pointer',
                          }}
                        >
                          APPLY
                        </button>
                      </form>
                    )}
                  </div>

                  {/* Price Breakdown Card */}
                  <div
                    style={{
                      backgroundColor: '#ffffff',
                      border: '1px solid #e5e7eb',
                      borderRadius: '4px',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                    }}
                  >
                    <div
                      style={{
                        padding: '14px 20px',
                        borderBottom: '1px solid #f1f5f9',
                        fontSize: '0.82rem',
                        fontWeight: 800,
                        color: '#878787',
                        textTransform: 'uppercase',
                        letterSpacing: '0.04em',
                      }}
                    >
                      PRICE DETAILS
                    </div>

                    <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: '#212121' }}>
                        <span>Price ({itemsCount} items)</span>
                        <span>${totalMrp > 0 ? totalMrp.toFixed(2) : itemsPrice.toFixed(2)}</span>
                      </div>

                      {catalogDiscount > 0 && (
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: '#212121' }}>
                          <span>Discount</span>
                          <span style={{ color: '#388e3c', fontWeight: 600 }}>- ${catalogDiscount.toFixed(2)}</span>
                        </div>
                      )}

                      {discountAmount > 0 && (
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: '#212121' }}>
                          <span>Coupons for you</span>
                          <span style={{ color: '#388e3c', fontWeight: 600 }}>- ${discountAmount.toFixed(2)}</span>
                        </div>
                      )}

                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: '#212121' }}>
                        <span>Delivery Charges</span>
                        <span style={{ color: '#388e3c', fontWeight: 600 }}>
                          {shippingPrice === 0 ? 'FREE' : `$${shippingPrice.toFixed(2)}`}
                        </span>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: '#212121' }}>
                        <span>Estimated Tax (8%)</span>
                        <span>${taxPrice.toFixed(2)}</span>
                      </div>

                      <div
                        style={{
                          borderTop: '1px dashed #e2e8f0',
                          paddingTop: '14px',
                          marginTop: '4px',
                          display: 'flex',
                          justifyContent: 'space-between',
                          fontSize: '1.15rem',
                          fontWeight: 800,
                          color: '#212121',
                        }}
                      >
                        <span>Total Amount</span>
                        <span>${totalPrice.toFixed(2)}</span>
                      </div>

                      {/* Total Savings Callout (Flipkart Green) */}
                      {totalSavings > 0 && (
                        <div
                          style={{
                            color: '#388e3c',
                            fontWeight: 700,
                            fontSize: '0.86rem',
                            borderTop: '1px solid #f1f5f9',
                            paddingTop: '10px',
                          }}
                        >
                          You will save ${totalSavings.toFixed(2)} on this order
                        </div>
                      )}

                      {/* SuperCoins Reward Callout */}
                      <div
                        style={{
                          backgroundColor: '#fffbeb',
                          border: '1px solid #fde68a',
                          borderRadius: '4px',
                          padding: '8px 12px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          fontSize: '0.8rem',
                          color: '#b45309',
                          fontWeight: 700,
                        }}
                      >
                        <span>✦</span>
                        <span>Earn {earnedCoins} SuperCoins with this purchase!</span>
                      </div>
                    </div>
                  </div>

                  {/* Flipkart Safe & Secure Guarantee Notice */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '16px 20px',
                      fontSize: '0.8rem',
                      color: '#878787',
                    }}
                  >
                    <ShieldCheck size={28} color="#878787" />
                    <span>Safe and Secure Payments. Easy returns. 100% Authentic products.</span>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* Tab 2: Order Cancellations Management */}
        {activeTab === 'cancellations' && (
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '4px',
              border: '1px solid #e5e7eb',
              boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
              padding: '24px',
            }}
          >
            <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#212121', marginBottom: '8px' }}>
              Order Cancellation & History
            </h2>
            <p style={{ color: '#64748b', fontSize: '0.88rem', marginBottom: '24px' }}>
              Review recent orders, verify status, and request cancellation for eligible unshipped orders.
            </p>

            {loadingOrders ? (
              <div className="skeleton" style={{ height: '240px' }} />
            ) : recentOrders.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 0', color: '#878787' }}>
                <Package size={36} color="#94a3b8" style={{ marginBottom: '10px' }} />
                <div>No orders placed yet.</div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {recentOrders.map((order) => {
                  const canCancel = order.status !== 'Delivered' && order.status !== 'Cancelled';

                  return (
                    <div
                      key={order._id}
                      style={{
                        border: '1px solid #e2e8f0',
                        borderRadius: '4px',
                        padding: '16px 20px',
                        backgroundColor: '#ffffff',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          borderBottom: '1px solid #f1f5f9',
                          paddingBottom: '10px',
                          marginBottom: '12px',
                          flexWrap: 'wrap',
                          gap: '10px',
                        }}
                      >
                        <div>
                          <span style={{ fontSize: '0.82rem', color: '#878787' }}>Order ID: </span>
                          <strong style={{ color: '#212121' }}>#{order._id.slice(-8).toUpperCase()}</strong>
                          <span style={{ margin: '0 8px', color: '#cbd5e1' }}>•</span>
                          <span style={{ fontSize: '0.82rem', color: '#878787' }}>
                            {new Date(order.createdAt).toLocaleDateString()}
                          </span>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span
                            className={`badge ${
                              order.status === 'Cancelled'
                                ? 'badge-sale'
                                : order.status === 'Delivered'
                                ? 'badge-success'
                                : 'badge-primary'
                            }`}
                          >
                            {order.status}
                          </span>

                          {canCancel && (
                            <button
                              onClick={() => setSelectedOrderForCancel(order)}
                              className="btn btn-danger btn-sm"
                              style={{ borderRadius: '2px', fontWeight: 700 }}
                            >
                              <RotateCcw size={12} />
                              <span>Cancel Order</span>
                            </button>
                          )}
                        </div>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {order.orderItems.map((item, idx) => (
                          <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
                            <span style={{ color: '#212121' }}>{item.qty} × {item.title}</span>
                            <span style={{ fontWeight: 700, color: '#212121' }}>${(item.price * item.qty).toFixed(2)}</span>
                          </div>
                        ))}
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          borderTop: '1px solid #f1f5f9',
                          marginTop: '12px',
                          paddingTop: '10px',
                          fontWeight: 800,
                          fontSize: '0.95rem',
                        }}
                      >
                        <span>Total Paid</span>
                        <span style={{ color: '#2874f0' }}>${order.totalPrice.toFixed(2)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Cancellation Modal */}
        {selectedOrderForCancel && (
          <OrderCancelModal
            order={selectedOrderForCancel}
            isOpen={Boolean(selectedOrderForCancel)}
            onClose={() => setSelectedOrderForCancel(null)}
            onCancelled={handleOrderCancelledCallback}
          />
        )}
      </div>
    </div>
  );
};

export default CartPage;
