import React, { useState, useEffect } from 'react';
import { API_BASE, apiFetch } from '../config';
import { getLocalOrders } from '../localStore';
import { getAllProducts } from '../data/products';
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
  Coins,
  Heart,
  ShoppingCart,
  ShieldCheck,
  RotateCcw,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import OrderCancelModal from '../components/OrderCancelModal';

const ProfilePage = ({ onOpenShop, onViewProduct }) => {
  const { user, updateProfile } = useAuth();
  const { wishlist, superCoins, addToCart } = useCart();
  const { addToast } = useToast();

  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [activeTab, setActiveTab] = useState('orders'); // 'orders' | 'wishlist' | 'settings'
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
        const res = await apiFetch(`${API_BASE}/orders/myorders`, {
          headers: { Authorization: `Bearer ${user.token}` },
        });
        const data = await res.json();
        if (data.success) {
          setOrders(data.orders || []);
        } else {
          setOrders(getLocalOrders());
        }
      } catch (err) {
        // Backend unreachable: show orders saved on this device.
        console.error('Error fetching orders, using local orders:', err);
        setOrders(getLocalOrders());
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

  const handleOrderCancelledCallback = (updatedOrder) => {
    setOrders((prev) =>
      prev.map((o) => (o._id === updatedOrder._id ? updatedOrder : o))
    );
  };

  return (
    <div className="animate-fade-in" style={{ padding: '24px 0 60px' }}>
      <div className="container">
        {/* User header */}
        <div
          className="glass-card"
          style={{
            padding: '32px',
            borderRadius: 'var(--radius-xl)',
            marginBottom: '32px',
            background: 'var(--bg-surface)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '20px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <div
              style={{
                width: '74px',
                height: '74px',
                borderRadius: '50%',
                background: 'var(--primary-gradient)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '2rem',
                fontWeight: 900,
                boxShadow: '0 8px 24px rgba(99, 102, 241, 0.4)',
              }}
            >
              {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                <h1 style={{ fontSize: '1.6rem', fontWeight: 700 }}>{user?.name || 'Customer'}</h1>
                <span className="assured-badge" style={{ padding: '3px 8px', fontSize: '0.68rem' }}>
                  Member
                </span>
              </div>
              <div style={{ fontSize: '0.86rem', color: 'var(--text-dim)' }}>
                {user?.email} &bull; Member since 2026
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '16px' }}>
            <div
              className="glass-panel"
              style={{
                padding: '12px 20px',
                borderRadius: 'var(--radius-md)',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
              }}
            >
              <Coins size={24} color="#f59e0b" />
              <div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 700 }}>
                  SuperCoins Balance
                </div>
                <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#f59e0b', fontFamily: 'var(--font-mono)' }}>
                  {superCoins} Coins
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Switcher */}
        <div
          className="glass-panel"
          style={{
            display: 'inline-flex',
            padding: '4px',
            borderRadius: 'var(--radius-full)',
            gap: '4px',
            marginBottom: '28px',
          }}
        >
          {[
            { id: 'orders', label: `My Orders (${orders.length})`, icon: Package },
            { id: 'wishlist', label: `Saved Wishlist (${wishlist.length})`, icon: Heart },
            { id: 'settings', label: 'Shipping & Profile', icon: User },
          ].map((tab) => {
            const IconComp = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '8px 18px',
                  borderRadius: 'var(--radius-full)',
                  border: 'none',
                  backgroundColor: isActive ? 'var(--primary)' : 'transparent',
                  color: isActive ? '#ffffff' : 'var(--text-body)',
                  fontWeight: isActive ? 700 : 500,
                  fontSize: '0.86rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                <IconComp size={15} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab 1: Orders */}
        {activeTab === 'orders' && (
          <div>
            {loadingOrders ? (
              <div className="skeleton" style={{ height: '300px', borderRadius: 'var(--radius-xl)' }} />
            ) : orders.length === 0 ? (
              <div className="glass-panel" style={{ padding: '50px 24px', textAlign: 'center', borderRadius: 'var(--radius-xl)' }}>
                <Package size={48} color="var(--text-dim)" style={{ marginBottom: '14px' }} />
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '8px' }}>No Orders Yet</h3>
                <p style={{ color: 'var(--text-body)', fontSize: '0.9rem', marginBottom: '20px' }}>
                  Explore our exclusive catalog drops and place your first order.
                </p>
                <button onClick={onOpenShop} className="btn btn-primary btn-sm" style={{ borderRadius: 'var(--radius-full)' }}>
                  Browse Catalog
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {orders.map((order) => (
                  <div key={order._id} className="glass-card" style={{ padding: '24px', borderRadius: 'var(--radius-lg)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '16px' }}>
                      <div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                          ORDER REFERENCE
                        </div>
                        <div style={{ fontSize: '1.05rem', fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--text-main)' }}>
                          #{order._id.toUpperCase()}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>
                          Placed on {new Date(order.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span
                          className="badge"
                          style={{
                            backgroundColor:
                              order.status === 'Cancelled'
                                ? 'rgba(244, 63, 94, 0.15)'
                                : order.status === 'Delivered'
                                ? 'rgba(16, 185, 129, 0.15)'
                                : 'rgba(99, 102, 241, 0.15)',
                            color:
                              order.status === 'Cancelled'
                                ? 'var(--accent-rose)'
                                : order.status === 'Delivered'
                                ? 'var(--accent-emerald)'
                                : 'var(--primary)',
                            fontSize: '0.8rem',
                            padding: '4px 12px',
                            borderRadius: 'var(--radius-full)',
                          }}
                        >
                          {order.status}
                        </span>

                        {order.status !== 'Delivered' && order.status !== 'Cancelled' && (
                          <button
                            onClick={() => setSelectedOrderForCancel(order)}
                            className="btn btn-danger btn-sm"
                            style={{ borderRadius: 'var(--radius-full)' }}
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Order Items */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', borderTop: '1px solid var(--border-subtle)', borderBottom: '1px solid var(--border-subtle)', padding: '14px 0', margin: '14px 0' }}>
                      {order.orderItems?.map((it, idx) => (
                        <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <img src={it.image} alt={it.title} style={{ width: '42px', height: '42px', objectFit: 'contain', borderRadius: '6px', backgroundColor: 'var(--bg-subtle)' }} />
                            <div>
                              <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>{it.title}</div>
                              <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>Quantity: {it.qty}</div>
                            </div>
                          </div>
                          <div style={{ fontWeight: 800, fontSize: '0.94rem', fontFamily: 'var(--font-heading)' }}>
                            ${(it.price * it.qty).toFixed(2)}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ fontSize: '0.84rem', color: 'var(--text-body)' }}>
                        Delivery to: <strong>{order.shippingAddress?.fullName}</strong> ({order.shippingAddress?.city})
                      </div>
                      <div style={{ fontSize: '1.15rem', fontWeight: 900, color: 'var(--primary)' }}>
                        Total: ${order.totalPrice?.toFixed(2)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Wishlist */}
        {activeTab === 'wishlist' && (
          <div>
            {wishlist.length === 0 ? (
              <div className="glass-panel" style={{ padding: '50px 24px', textAlign: 'center', borderRadius: 'var(--radius-xl)' }}>
                <Heart size={48} color="var(--text-dim)" style={{ marginBottom: '14px' }} />
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '8px' }}>Your Wishlist is Empty</h3>
                <p style={{ color: 'var(--text-body)', fontSize: '0.9rem', marginBottom: '20px' }}>
                  Tap the heart icon on any product card to save it for later.
                </p>
                <button onClick={onOpenShop} className="btn btn-primary btn-sm" style={{ borderRadius: 'var(--radius-full)' }}>
                  Browse products
                </button>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 260px), 1fr))', gap: '20px' }}>
                {wishlist.map((productId) => {
                  const p = getAllProducts().find((x) => x._id === productId);
                  return (
                    <div key={productId} className="glass-card" style={{ padding: '20px', borderRadius: 'var(--radius-lg)', textAlign: 'center' }}>
                      {p ? (
                        <>
                          <img
                            src={(p.images?.[0] || p.image || '').replace('w=1000', 'w=480')}
                            alt={p.title}
                            loading="lazy"
                            onError={(e) => {
                              if (!e.currentTarget.src.includes('picsum.photos')) {
                                e.currentTarget.src = `https://picsum.photos/seed/${p._id}/700/700`;
                              }
                            }}
                            style={{ width: '100%', height: '160px', objectFit: 'contain', marginBottom: '12px' }}
                          />
                          <div style={{ fontWeight: 700, marginBottom: '4px' }}>{p.title}</div>
                          <div style={{ color: 'var(--text-dim)', marginBottom: '12px' }}>
                            ${Number(p.discountPrice || p.price).toFixed(2)}
                          </div>
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <button
                              onClick={() => onViewProduct && onViewProduct(productId)}
                              className="btn btn-secondary btn-sm"
                              style={{ flex: 1, borderRadius: 'var(--radius-full)' }}
                            >
                              View Product
                            </button>
                            <button
                              onClick={() => {
                                addToCart(p, 1);
                                addToast(`Added "${p.title}" to cart!`, 'success');
                              }}
                              className="btn btn-primary btn-sm"
                              style={{ flex: 1, borderRadius: 'var(--radius-full)' }}
                            >
                              Add to Cart
                            </button>
                          </div>
                        </>
                      ) : (
                        <>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)', marginBottom: '8px', fontFamily: 'var(--font-mono)' }}>
                            ID: {productId}
                          </div>
                          <button
                            onClick={() => onViewProduct && onViewProduct(productId)}
                            className="btn btn-primary btn-sm"
                            style={{ borderRadius: 'var(--radius-full)', width: '100%' }}
                          >
                            View Product
                          </button>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Settings */}
        {activeTab === 'settings' && (
          <div className="glass-panel" style={{ padding: '32px', borderRadius: 'var(--radius-xl)', maxWidth: '640px' }}>
            <h2 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '20px' }}>
              Personal Details &amp; Default Shipping Address
            </h2>

            <form onSubmit={handleProfileSave}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input type="text" className="form-control" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>

              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input type="text" className="form-control" value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>

              <div className="form-group">
                <label className="form-label">Street Address</label>
                <input type="text" className="form-control" value={street} onChange={(e) => setStreet(e.target.value)} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label className="form-label">City</label>
                  <input type="text" className="form-control" value={city} onChange={(e) => setCity(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">State</label>
                  <input type="text" className="form-control" value={state} onChange={(e) => setState(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">ZIP Code</label>
                  <input type="text" className="form-control" value={postalCode} onChange={(e) => setPostalCode(e.target.value)} />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: '24px' }}>
                <label className="form-label">Country</label>
                <input type="text" className="form-control" value={country} onChange={(e) => setCountry(e.target.value)} />
              </div>

              <button type="submit" disabled={updating} className="btn btn-primary btn-lg" style={{ borderRadius: 'var(--radius-full)' }}>
                {updating ? 'Saving...' : 'Save Profile Changes'}
              </button>
            </form>
          </div>
        )}
      </div>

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

export default ProfilePage;
