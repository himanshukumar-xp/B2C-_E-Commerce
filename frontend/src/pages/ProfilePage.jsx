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
      default:
        return 'badge-primary';
    }
  };

  return (
    <div className="container animate-fade-in" style={{ padding: '40px 24px' }}>
      {/* Header Profile Bar */}
      <div
        className="glass-panel"
        style={{
          padding: '28px',
          borderRadius: '20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '20px',
          marginBottom: '36px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <img
            src={user?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'}
            alt={user?.name}
            style={{
              width: '72px',
              height: '72px',
              borderRadius: '50%',
              border: '2px solid var(--primary-500)',
              objectFit: 'cover',
            }}
          />
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <h1 style={{ fontSize: '1.7rem', fontWeight: 800 }}>{user?.name}</h1>
              <span className="badge badge-primary">{user?.role}</span>
            </div>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>{user?.email}</p>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)', marginTop: '2px' }}>
              Member since {new Date(user?.createdAt || Date.now()).toLocaleDateString()}
            </p>
          </div>
        </div>

        {/* Tab Buttons */}
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={() => setActiveTab('orders')}
            className={`btn ${activeTab === 'orders' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
            style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <Package size={16} />
            <span>Order History ({orders.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`btn ${activeTab === 'settings' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
            style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <Edit2 size={16} />
            <span>Account Settings</span>
          </button>
        </div>
      </div>

      {/* Main Tab Content */}
      {activeTab === 'orders' && (
        <div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '20px' }}>
            My Orders & Tracking ({orders.length})
          </h2>

          {loadingOrders ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {[1, 2].map((i) => (
                <div key={i} className="skeleton" style={{ height: '180px', borderRadius: '16px' }} />
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div
              className="glass-panel"
              style={{
                padding: '60px 24px',
                textAlign: 'center',
                borderRadius: '20px',
              }}
            >
              <Package size={48} color="var(--text-dim)" style={{ marginBottom: '16px' }} />
              <h3 style={{ fontSize: '1.25rem', marginBottom: '8px' }}>No orders placed yet</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '20px' }}>
                Explore the catalog and make your first simulated purchase with the Demo Payment Gateway!
              </p>
              <button onClick={onOpenShop} className="btn btn-primary">
                Browse Products
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {orders.map((order) => (
                <div
                  key={order._id}
                  className="glass-panel"
                  style={{
                    padding: '24px',
                    borderRadius: '16px',
                    border: '1px solid var(--border-subtle)',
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
                      paddingBottom: '16px',
                      borderBottom: '1px solid var(--border-subtle)',
                      marginBottom: '18px',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '0.82rem', color: 'var(--text-dim)' }}>Order ID:</span>
                        <strong style={{ fontSize: '0.92rem', color: '#ffffff' }}>#{order._id.substring(0, 10)}...</strong>
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>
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
                        <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#ffffff' }}>
                          ${order.totalPrice.toFixed(2)}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: order.isPaid ? 'var(--accent-emerald)' : '#f43f5e' }}>
                          {order.isPaid ? `✓ Paid via ${order.paymentMethod}` : 'Payment Pending'}
                        </div>
                      </div>

                      {order.status !== 'Delivered' && order.status !== 'Cancelled' && (
                        <button
                          onClick={() => setSelectedOrderForCancel(order)}
                          className="btn btn-danger btn-sm"
                          style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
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
                        borderRadius: '10px',
                        background: 'rgba(244, 63, 94, 0.08)',
                        border: '1px solid rgba(244, 63, 94, 0.2)',
                        marginBottom: '14px',
                        fontSize: '0.82rem',
                      }}
                    >
                      <strong style={{ color: '#fb7185' }}>Cancellation Reason:</strong>{' '}
                      <span>{order.cancellationReason || 'Requested by customer'}</span>
                      {order.cancellationComments && (
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '2px' }}>
                          Note: "{order.cancellationComments}"
                        </div>
                      )}
                    </div>
                  )}

                  {/* Tracking Timeline */}
                  <div
                    style={{
                      background: 'rgba(255, 255, 255, 0.02)',
                      padding: '14px 18px',
                      borderRadius: '12px',
                      marginBottom: '18px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      position: 'relative',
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
                          color={st.done ? 'var(--accent-emerald)' : 'var(--text-dim)'}
                        />
                        <span style={{ fontSize: '0.8rem', color: st.done ? '#ffffff' : 'var(--text-dim)', fontWeight: st.done ? 600 : 400 }}>
                          {st.step}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Order Items */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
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
                              width: '48px',
                              height: '48px',
                              borderRadius: '8px',
                              objectFit: 'cover',
                            }}
                          />
                          <div>
                            <div style={{ fontSize: '0.9rem', fontWeight: 600, color: '#ffffff' }}>
                              {item.title}
                            </div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>
                              Qty: {item.qty} × ${item.price.toFixed(2)}
                            </div>
                          </div>
                        </div>
                        <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                          ${(item.qty * item.price).toFixed(2)}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Shipping & Payment Details Footer */}
                  {order.paymentResult && (
                    <div
                      style={{
                        marginTop: '16px',
                        paddingTop: '12px',
                        borderTop: '1px solid rgba(255, 255, 255, 0.05)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '0.78rem',
                        color: 'var(--text-dim)',
                      }}
                    >
                      <div>
                        Demo Txn ID: <span style={{ color: 'var(--text-muted)' }}>{order.paymentResult.id}</span>
                      </div>
                      <div>
                        Ship to: {order.shippingAddress?.address}, {order.shippingAddress?.city}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Settings / Edit Profile Tab */}
      {activeTab === 'settings' && (
        <div className="glass-panel" style={{ padding: '32px', borderRadius: '20px', maxWidth: '640px' }}>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '20px' }}>
            Account & Shipping Details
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

            <div style={{ borderTop: '1px solid var(--border-subtle)', margin: '20px 0', paddingTop: '16px' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '14px', color: '#ffffff' }}>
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

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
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

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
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
              style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '10px' }}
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
  );
};

export default ProfilePage;
