import React, { useState, useEffect } from 'react';
import {
  User,
  Package,
  MapPin,
  Clock,
  CheckCircle2,
  AlertCircle,
  Truck,
  CreditCard,
  Edit2,
  Check,
  Save,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import OrderCancelModal from '../components/OrderCancelModal';

const ProfilePage = ({ onOpenShop }) => {
  const { user, updateProfile } = useAuth();
  const { addToast } = useToast();

  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [activeTab, setActiveTab] = useState('orders'); // 'orders' | 'settings'
  const [selectedOrderForCancel, setSelectedOrderForCancel] = useState(null);

  // Profile Edit State
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [street, setStreet] = useState(user?.address?.street || '');
  const [city, setCity] = useState(user?.address?.city || '');
  const [state, setState] = useState(user?.address?.state || '');
  const [postalCode, setPostalCode] = useState(user?.address?.postalCode || '');
  const [country, setCountry] = useState(user?.address?.country || 'United States');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    const fetchOrders = async () => {
      if (!user?.token) return;
      try {
        const res = await fetch('http://localhost:5000/api/orders/myorders', {
          headers: { Authorization: `Bearer ${user.token}` },
        });
        const data = await res.json();
        if (data.success) {
          setOrders(data.orders || []);
        }
      } catch (err) {
        console.error('Error fetching orders:', err);
      } finally {
        setLoadingOrders(false);
      }
    };

    fetchOrders();
  }, [user]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setUpdating(true);
    const res = await updateProfile({
      name,
      phone,
      address: { street, city, state, postalCode, country },
    });
    setUpdating(false);

    if (res.success) {
      addToast('Profile & shipping address updated!', 'success');
    } else {
      addToast(res.message || 'Error updating profile', 'error');
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'Delivered':
        return 'badge-success';
      case 'Processing':
        return 'badge-primary';
      case 'Shipped':
        return 'badge-warning';
      case 'Cancelled':
        return 'badge-sale';
      default:
        return 'badge-primary';
    }
  };

  return (
    <div style={{ backgroundColor: '#f1f2f4', minHeight: '85vh', padding: '24px 0 50px' }}>
      <div className="container">
        {/* Header Profile Bar */}
        <div
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '4px',
            border: '1px solid #e5e7eb',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
            padding: '24px 28px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '20px',
            marginBottom: '20px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <img
              src={user?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'}
              alt={user?.name}
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                border: '2px solid #2874f0',
                objectFit: 'cover',
              }}
            />
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <h1 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#212121' }}>{user?.name}</h1>
                <span className="badge badge-primary">{user?.role}</span>
              </div>
              <p style={{ fontSize: '0.86rem', color: '#64748b' }}>{user?.email}</p>
              <p style={{ fontSize: '0.78rem', color: '#878787', marginTop: '2px' }}>
                Member since {new Date(user?.createdAt || Date.now()).toLocaleDateString()}
              </p>
            </div>
          </div>

          {/* Tab Buttons */}
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={() => setActiveTab('orders')}
              style={{
                padding: '8px 18px',
                borderRadius: '4px',
                border: 'none',
                backgroundColor: activeTab === 'orders' ? '#2874f0' : '#ffffff',
                color: activeTab === 'orders' ? '#ffffff' : '#212121',
                fontWeight: 700,
                fontSize: '0.86rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
              }}
            >
              <Package size={16} />
              <span>My Orders ({orders.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              style={{
                padding: '8px 18px',
                borderRadius: '4px',
                border: 'none',
                backgroundColor: activeTab === 'settings' ? '#2874f0' : '#ffffff',
                color: activeTab === 'settings' ? '#ffffff' : '#212121',
                fontWeight: 700,
                fontSize: '0.86rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
              }}
            >
              <Edit2 size={16} />
              <span>Profile Settings</span>
            </button>
          </div>
        </div>

        {/* Main Tab Content */}
        {activeTab === 'orders' && (
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#212121', marginBottom: '16px' }}>
              Order History & Tracking
            </h2>

            {loadingOrders ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {[1, 2].map((i) => (
                  <div key={i} className="skeleton" style={{ height: '160px', borderRadius: '4px' }} />
                ))}
              </div>
            ) : orders.length === 0 ? (
              <div
                style={{
                  backgroundColor: '#ffffff',
                  padding: '50px 24px',
                  textAlign: 'center',
                  borderRadius: '4px',
                  border: '1px solid #e5e7eb',
                }}
              >
                <Package size={44} color="#94a3b8" style={{ marginBottom: '14px' }} />
                <h3 style={{ fontSize: '1.2rem', color: '#212121', marginBottom: '6px' }}>No orders placed yet</h3>
                <p style={{ color: '#64748b', fontSize: '0.88rem', marginBottom: '18px' }}>
                  Explore the catalog and make your first simulated purchase!
                </p>
                <button onClick={onOpenShop} className="btn btn-primary btn-sm">
                  Browse Products
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {orders.map((order) => (
                  <div
                    key={order._id}
                    style={{
                      backgroundColor: '#ffffff',
                      padding: '20px',
                      borderRadius: '4px',
                      border: '1px solid #e5e7eb',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                    }}
                  >
                    {/* Order Header */}
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '12px',
                        paddingBottom: '14px',
                        borderBottom: '1px solid #f1f5f9',
                        marginBottom: '16px',
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontSize: '0.82rem', color: '#878787' }}>Order ID:</span>
                          <strong style={{ fontSize: '0.92rem', color: '#212121' }}>#{order._id.substring(0, 10).toUpperCase()}...</strong>
                        </div>
                        <div style={{ fontSize: '0.78rem', color: '#878787' }}>
                          Placed on {new Date(order.createdAt).toLocaleDateString()} at {new Date(order.createdAt).toLocaleTimeString()}
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span className={`badge ${getStatusBadgeClass(order.status)}`}>
                          {order.status}
                        </span>
                        {order.refundStatus === 'REFUNDED' && (
                          <span className="badge badge-success" style={{ fontSize: '0.7rem' }}>
                            ✓ REFUNDED
                          </span>
                        )}
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#212121' }}>
                            ${order.totalPrice.toFixed(2)}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: order.isPaid ? '#16a34a' : '#e11d48' }}>
                            {order.isPaid ? `✓ Paid via ${order.paymentMethod}` : 'Payment Pending'}
                          </div>
                        </div>

                        {order.status !== 'Delivered' && order.status !== 'Cancelled' && (
                          <button
                            onClick={() => setSelectedOrderForCancel(order)}
                            className="btn btn-danger btn-sm"
                            style={{ display: 'flex', alignItems: 'center', gap: '6px', borderRadius: '2px' }}
                          >
                            <XCircle size={14} />
                            <span>Cancel Order</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* If cancelled, show reason banner */}
                    {order.status === 'Cancelled' && (
                      <div
                        style={{
                          padding: '10px 14px',
                          borderRadius: '4px',
                          backgroundColor: '#fff1f2',
                          border: '1px solid #fecdd3',
                          marginBottom: '14px',
                          fontSize: '0.82rem',
                        }}
                      >
                        <strong style={{ color: '#e11d48' }}>Cancellation Reason:</strong>{' '}
                        <span>{order.cancellationReason || 'Requested by customer'}</span>
                        {order.cancellationComments && (
                          <div style={{ color: '#64748b', fontSize: '0.75rem', marginTop: '2px' }}>
                            Note: "{order.cancellationComments}"
                          </div>
                        )}
                      </div>
                    )}

                    {/* Tracking Timeline */}
                    <div
                      style={{
                        backgroundColor: '#f8fafc',
                        padding: '12px 16px',
                        borderRadius: '4px',
                        marginBottom: '16px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        border: '1px solid #f1f5f9',
                      }}
                    >
                      {[
                        { step: 'Order Placed', done: true },
                        { step: 'Payment Confirmed', done: order.isPaid },
                        { step: 'Processing', done: order.status === 'Processing' || order.status === 'Shipped' || order.status === 'Delivered' },
                        { step: 'Delivered', done: order.status === 'Delivered' },
                      ].map((st, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <CheckCircle2
                            size={16}
                            color={st.done ? '#16a34a' : '#cbd5e1'}
                          />
                          <span style={{ fontSize: '0.8rem', color: st.done ? '#212121' : '#878787', fontWeight: st.done ? 700 : 400 }}>
                            {st.step}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Order Items */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {order.orderItems.map((item, idx) => (
                        <div
                          key={idx}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '12px',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <img
                              src={item.image}
                              alt={item.title}
                              style={{
                                width: '44px',
                                height: '44px',
                                borderRadius: '4px',
                                objectFit: 'contain',
                                backgroundColor: '#f8fafc',
                                padding: '2px',
                              }}
                            />
                            <div>
                              <div style={{ fontSize: '0.88rem', fontWeight: 600, color: '#212121' }}>
                                {item.title}
                              </div>
                              <div style={{ fontSize: '0.78rem', color: '#878787' }}>
                                Qty: {item.qty} × ${item.price.toFixed(2)}
                              </div>
                            </div>
                          </div>
                          <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#212121' }}>
                            ${(item.qty * item.price).toFixed(2)}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Settings / Edit Profile Tab */}
        {activeTab === 'settings' && (
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '4px',
              border: '1px solid #e5e7eb',
              boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
              padding: '28px',
              maxWidth: '640px',
            }}
          >
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#212121', marginBottom: '18px' }}>
              Account & Default Shipping Details
            </h2>

            <form onSubmit={handleProfileSave}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="form-control"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input
                  type="text"
                  placeholder="+1 (555) 000-0000"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="form-control"
                />
              </div>

              <div style={{ borderTop: '1px solid #f1f5f9', margin: '20px 0', paddingTop: '16px' }}>
                <h3 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '12px', color: '#212121' }}>
                  Default Delivery Address
                </h3>

                <div className="form-group">
                  <label className="form-label">Street Address</label>
                  <input
                    type="text"
                    placeholder="e.g. 100 Main St, Apt 4B"
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    className="form-control"
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div className="form-group">
                    <label className="form-label">City</label>
                    <input
                      type="text"
                      placeholder="Seattle"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="form-control"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">State / Province</label>
                    <input
                      type="text"
                      placeholder="WA"
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      className="form-control"
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div className="form-group">
                    <label className="form-label">Postal / Zip Code</label>
                    <input
                      type="text"
                      placeholder="98101"
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      className="form-control"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Country</label>
                    <input
                      type="text"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="form-control"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={updating}
                className="btn btn-primary"
                style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '10px', borderRadius: '2px', fontWeight: 700 }}
              >
                <Save size={16} />
                <span>{updating ? 'Saving...' : 'Save Profile Changes'}</span>
              </button>
            </form>
          </div>
        )}

        {/* Order Cancellation Modal */}
        <OrderCancelModal
          order={selectedOrderForCancel}
          isOpen={!!selectedOrderForCancel}
          onClose={() => setSelectedOrderForCancel(null)}
          onOrderCancelled={(updatedOrder) => {
            setOrders((prev) =>
              prev.map((o) => (o._id === updatedOrder._id ? updatedOrder : o))
            );
          }}
        />
      </div>
    </div>
  );
};

export default ProfilePage;
