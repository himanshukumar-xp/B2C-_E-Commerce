import React, { useState, useEffect } from 'react';
import { API_BASE, apiFetch } from '../config';
import { getAllProducts } from '../data/products';
import {
  Star,
  ShoppingCart,
  Zap,
  ArrowLeft,
  Truck,
  RotateCcw,
  Check,
  Send,
  MapPin,
  Tag,
  Heart,
  ChevronRight,
  Plus,
  Minus,
  ShieldCheck,
  Coins,
  Share2,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const ProductDetailPage = ({ productId, onBack, onNavigateCheckout, onOpenAuth }) => {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [activeTab, setActiveTab] = useState('specs'); // 'specs' | 'reviews' | 'shipping'

  // Pincode Delivery Checker
  const [pincode, setPincode] = useState('98101');
  const [pincodeChecked, setPincodeChecked] = useState(true);

  const { addToCart, toggleWishlist, isWishlisted } = useCart();
  const { user, isAuthenticated } = useAuth();
  const { addToast } = useToast();

  const fetchProduct = async () => {
    setLoading(true);
    try {
      const res = await apiFetch(`${API_BASE}/products/${productId}`);
      const data = await res.json();
      if (data.success) {
        setProduct(data.product);
      } else {
        const local = getAllProducts().find((p) => p._id === productId);
        if (local) setProduct(local);
      }
    } catch (err) {
      // Backend unreachable: fall back to the bundled catalog entry.
      console.error('Error fetching product details, using bundled catalog:', err);
      const local = getAllProducts().find((p) => p._id === productId);
      if (local) setProduct(local);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (productId) {
      fetchProduct();
      window.scrollTo(0, 0);
    }
  }, [productId]);

  if (loading) {
    return (
      <div style={{ minHeight: '80vh', padding: '40px 0' }}>
        <div className="container">
          <div className="skeleton" style={{ height: '600px', borderRadius: 'var(--radius-xl)' }} />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div style={{ minHeight: '80vh', padding: '60px 0' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <h2 style={{ marginBottom: '16px' }}>Product Not Found</h2>
          <button onClick={onBack} className="btn btn-primary" style={{ borderRadius: 'var(--radius-full)' }}>
            Back to Catalog
          </button>
        </div>
      </div>
    );
  }

  const effectivePrice = product.discountPrice || product.price;
  const discountPercent =
    product.discountPrice && product.discountPrice < product.price
      ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
      : null;
  const savings = product.discountPrice ? (product.price - product.discountPrice).toFixed(2) : null;
  const wishlisted = isWishlisted(product._id);

  const imagesList = (
    Array.isArray(product.images) && product.images.length > 0
      ? product.images
      : [product.image || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80']
  ).map((src) => (typeof src === 'string' ? src.replace('w=1000', 'w=800') : src));

  const handleAddToCart = () => {
    addToCart(product, quantity);
    addToast(`Added ${quantity} × "${product.title}" to cart!`, 'success');
  };

  const handleBuyNow = () => {
    addToCart(product, quantity);
    onNavigateCheckout();
  };

  const handleWishlistToggle = () => {
    toggleWishlist(product._id);
    if (!wishlisted) {
      addToast(`Saved to your Wishlist!`, 'success');
    } else {
      addToast(`Removed from Wishlist`, 'info');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      addToast('Please sign in to submit a verified review', 'info');
      onOpenAuth();
      return;
    }
    if (!reviewComment.trim()) {
      addToast('Please write a review comment', 'error');
      return;
    }

    // Backend unreachable (or a bundled-catalog product): add the review locally.
    const addReviewLocally = () => {
      setProduct((prev) => {
        if (!prev) return prev;
        const reviews = [
          ...(prev.reviews || []),
          {
            user: user?._id || 'local-user',
            name: user?.name || 'Customer',
            rating: reviewRating,
            comment: reviewComment,
            createdAt: new Date().toISOString(),
          },
        ];
        return {
          ...prev,
          reviews,
          numReviews: reviews.length,
          rating: reviews.reduce((acc, r) => acc + Number(r.rating || 0), 0) / reviews.length,
        };
      });
      addToast('Review submitted successfully!', 'success');
      setReviewComment('');
    };

    setSubmittingReview(true);
    try {
      const res = await apiFetch(`${API_BASE}/products/${productId}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify({
          rating: reviewRating,
          comment: reviewComment,
        }),
      });
      const data = await res.json();
      if (data.success) {
        addToast('Review submitted successfully!', 'success');
        setReviewComment('');
        fetchProduct();
      } else if (String(productId).startsWith('sample-') || String(productId).startsWith('local-')) {
        addReviewLocally();
      } else {
        addToast(data.message || 'Failed to submit review', 'error');
      }
    } catch (err) {
      addReviewLocally();
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="animate-fade-in" style={{ padding: '24px 0 60px' }}>
      <div className="container">
        {/* Navigation Breadcrumb */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.84rem', color: 'var(--text-dim)', marginBottom: '20px' }}>
          <button
            onClick={onBack}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--primary)',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: 0,
              fontWeight: 600,
            }}
          >
            <ArrowLeft size={16} /> Back to Catalog
          </button>
          <span>/</span>
          <span>{product.category}</span>
          <span>/</span>
          <span style={{ color: 'var(--text-main)', fontWeight: 600 }}>{product.title}</span>
        </div>

        {/* Main Product Showcase: 2-Column Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 360px), 1fr))',
            gap: '40px',
            alignItems: 'start',
            marginBottom: '48px',
          }}
        >
          {/* Left Column: Image Gallery & Quick CTAs */}
          <div style={{ position: 'sticky', top: '120px' }}>
            <div
              className="glass-card"
              style={{
                borderRadius: 'var(--radius-xl)',
                overflow: 'hidden',
                backgroundColor: 'var(--bg-card)',
                padding: '24px',
                position: 'relative',
                marginBottom: '16px',
              }}
            >
              {/* Wishlist Overlay Button */}
              <button
                onClick={handleWishlistToggle}
                style={{
                  position: 'absolute',
                  top: '16px',
                  right: '16px',
                  zIndex: 10,
                  width: '42px',
                  height: '42px',
                  borderRadius: '50%',
                  border: '1px solid var(--border-subtle)',
                  backgroundColor: wishlisted ? 'rgba(244, 63, 94, 0.15)' : 'var(--bg-surface)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  boxShadow: 'var(--shadow-sm)',
                }}
              >
                <Heart size={20} color={wishlisted ? '#f43f5e' : 'var(--text-body)'} fill={wishlisted ? '#f43f5e' : 'none'} />
              </button>

              {/* Main Image Stage */}
              <div
                style={{
                  width: '100%',
                  height: '380px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: 'var(--bg-subtle)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '20px',
                  overflow: 'hidden',
                }}
              >
                <img
                  src={imagesList[selectedImageIndex]}
                  alt={product.title}
                  style={{
                    maxWidth: '100%',
                    maxHeight: '100%',
                    objectFit: 'contain',
                    transition: 'transform 0.4s ease',
                    filter: 'drop-shadow(0 14px 28px rgba(0,0,0,0.18))',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.08)')}
                  onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                />
              </div>

              {/* Thumbnails Strip */}
              {imagesList.length > 1 && (
                <div style={{ display: 'flex', gap: '10px', marginTop: '16px', justifyContent: 'center' }}>
                  {imagesList.map((img, idx) => (
                    <div
                      key={idx}
                      onClick={() => setSelectedImageIndex(idx)}
                      style={{
                        width: '64px',
                        height: '64px',
                        borderRadius: 'var(--radius-md)',
                        border: `2px solid ${selectedImageIndex === idx ? 'var(--primary)' : 'var(--border-subtle)'}`,
                        backgroundColor: 'var(--bg-subtle)',
                        padding: '4px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'all 0.2s',
                      }}
                    >
                      <img src={img} alt="Thumbnail" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Action CTA Strip */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <button
                onClick={handleAddToCart}
                className="btn btn-cart btn-lg"
                style={{ borderRadius: 'var(--radius-md)', gap: '8px' }}
              >
                <ShoppingCart size={18} />
                <span>Add to Cart</span>
              </button>

              <button
                onClick={handleBuyNow}
                className="btn btn-buy-now btn-lg"
                style={{ borderRadius: 'var(--radius-md)', gap: '8px' }}
              >
                <Zap size={18} />
                <span>Buy Now</span>
              </button>
            </div>
          </div>

          {/* Right Column: Information & Details */}
          <div>
            {/* Brand & Assured Badges */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
              <span style={{ fontSize: '0.76rem', fontWeight: 800, color: 'var(--primary)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                {product.brand || 'Nexus'}
              </span>
              <span className="assured-badge">
                Verified
              </span>
            </div>

            {/* Title */}
            <h1 style={{ fontSize: '2rem', fontWeight: 800, lineHeight: 1.25, marginBottom: '14px' }}>
              {product.title}
            </h1>

            {/* Rating & Reviews Bar */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
              <div className="rating-pill">
                <span>{product.rating ? Number(product.rating).toFixed(1) : '4.8'}</span>
                <Star size={12} fill="#ffffff" color="#ffffff" />
              </div>
              <span style={{ fontSize: '0.86rem', color: 'var(--text-dim)', fontWeight: 500 }}>
                {product.numReviews || 34} Ratings &amp; Verified Reviews
              </span>
            </div>

            {/* Price Showcase Card */}
            <div
              className="glass-panel"
              style={{
                padding: '20px 24px',
                borderRadius: 'var(--radius-lg)',
                marginBottom: '24px',
                background: 'var(--bg-subtle)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '14px', marginBottom: '8px' }}>
                <span style={{ fontSize: '2.2rem', fontWeight: 900, fontFamily: 'var(--font-heading)', color: 'var(--text-main)' }}>
                  ${Number(effectivePrice).toFixed(2)}
                </span>
                {product.discountPrice && product.discountPrice < product.price && (
                  <>
                    <span style={{ fontSize: '1.2rem', color: 'var(--text-dim)', textDecoration: 'line-through' }}>
                      ${Number(product.price).toFixed(2)}
                    </span>
                    <span
                      style={{
                        backgroundColor: 'rgba(244, 63, 94, 0.15)',
                        color: 'var(--accent-rose)',
                        fontSize: '0.85rem',
                        fontWeight: 800,
                        padding: '4px 10px',
                        borderRadius: 'var(--radius-full)',
                      }}
                    >
                      {discountPercent}% OFF
                    </span>
                  </>
                )}
              </div>

              {savings && (
                <div style={{ fontSize: '0.84rem', color: 'var(--accent-emerald)', fontWeight: 700, marginBottom: '10px' }}>
                  You save ${savings} on this purchase!
                </div>
              )}

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem', color: '#f59e0b', fontWeight: 600 }}>
                <Coins size={16} />
                <span>Earn {Math.round(effectivePrice * 0.1)} SuperCoins on this order</span>
              </div>
            </div>

            {/* Quantity Stepper & Stock status */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '24px' }}>
              <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-main)' }}>Quantity:</span>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  padding: '2px',
                }}
              >
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  style={{
                    width: '36px',
                    height: '36px',
                    border: 'none',
                    background: 'none',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--text-main)',
                  }}
                >
                  <Minus size={16} />
                </button>
                <span style={{ width: '40px', textAlign: 'center', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity((q) => Math.min(product.stock || 10, q + 1))}
                  style={{
                    width: '36px',
                    height: '36px',
                    border: 'none',
                    background: 'none',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--text-main)',
                  }}
                >
                  <Plus size={16} />
                </button>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span className="pulse-dot" />
                <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--accent-emerald)' }}>
                  {product.stock > 0 ? `${product.stock} Units In Stock` : 'Out of Stock'}
                </span>
              </div>
            </div>

            {/* Pincode Delivery Estimator */}
            <div
              className="glass-panel"
              style={{
                padding: '16px 20px',
                borderRadius: 'var(--radius-md)',
                marginBottom: '28px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <MapPin size={16} color="var(--primary)" />
                <span style={{ fontSize: '0.86rem', fontWeight: 700 }}>Delivery &amp; Service</span>
              </div>
              <div style={{ display: 'flex', gap: '8px', maxWidth: '340px', marginBottom: '8px' }}>
                <input
                  type="text"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="Enter ZIP / Pincode"
                  className="form-control"
                  style={{ padding: '8px 12px', fontSize: '0.85rem' }}
                />
                <button
                  onClick={() => {
                    setPincodeChecked(true);
                    addToast(`Delivery available for postal code ${pincode}`, 'success');
                  }}
                  className="btn btn-secondary btn-sm"
                >
                  Check
                </button>
              </div>

              {pincodeChecked && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem', color: 'var(--accent-emerald)', fontWeight: 600 }}>
                  <Truck size={15} />
                  <span>Free Express Delivery by Tomorrow, 2:00 PM</span>
                </div>
              )}
            </div>

            {/* Tabbed Specifications & Customer Reviews */}
            <div>
              <div
                style={{
                  display: 'flex',
                  gap: '8px',
                  borderBottom: '1px solid var(--border-subtle)',
                  marginBottom: '18px',
                }}
              >
                {[
                  { id: 'specs', label: 'Product Highlights' },
                  { id: 'reviews', label: `Reviews (${product.reviews?.length || 0})` },
                  { id: 'shipping', label: 'Shipping & Warranty' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    style={{
                      background: 'none',
                      border: 'none',
                      borderBottom: `2px solid ${activeTab === tab.id ? 'var(--primary)' : 'transparent'}`,
                      color: activeTab === tab.id ? 'var(--primary)' : 'var(--text-body)',
                      fontWeight: activeTab === tab.id ? 700 : 500,
                      fontSize: '0.92rem',
                      padding: '10px 16px',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                    }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Tab: Specs */}
              {activeTab === 'specs' && (
                <div className="glass-panel" style={{ padding: '20px', borderRadius: 'var(--radius-md)' }}>
                  <p style={{ lineHeight: 1.6, fontSize: '0.92rem', color: 'var(--text-body)', marginBottom: '16px' }}>
                    {product.description}
                  </p>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '0.85rem' }}>
                    <div style={{ color: 'var(--text-dim)' }}>Brand: <strong style={{ color: 'var(--text-main)' }}>{product.brand || 'Nexus'}</strong></div>
                    <div style={{ color: 'var(--text-dim)' }}>Category: <strong style={{ color: 'var(--text-main)' }}>{product.category}</strong></div>
                    <div style={{ color: 'var(--text-dim)' }}>Model Year: <strong style={{ color: 'var(--text-main)' }}>2026 Edition</strong></div>
                    <div style={{ color: 'var(--text-dim)' }}>Warranty: <strong style={{ color: 'var(--text-main)' }}>1 Year Limited Worldwide</strong></div>
                  </div>
                </div>
              )}

              {/* Tab: Reviews */}
              {activeTab === 'reviews' && (
                <div className="glass-panel" style={{ padding: '20px', borderRadius: 'var(--radius-md)' }}>
                  {/* Write a review form */}
                  <form onSubmit={handleReviewSubmit} style={{ marginBottom: '24px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '20px' }}>
                    <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '10px' }}>
                      Write a Verified Customer Review
                    </h4>
                    <div style={{ display: 'flex', gap: '6px', marginBottom: '12px' }}>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          type="button"
                          key={star}
                          onClick={() => setReviewRating(star)}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px' }}
                        >
                          <Star size={20} fill={star <= reviewRating ? '#f59e0b' : 'none'} color={star <= reviewRating ? '#f59e0b' : 'var(--text-dim)'} />
                        </button>
                      ))}
                    </div>
                    <textarea
                      rows={3}
                      placeholder="Share your experience with this product..."
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      className="form-control"
                      style={{ marginBottom: '10px', resize: 'vertical' }}
                    />
                    <button type="submit" disabled={submittingReview} className="btn btn-primary btn-sm">
                      {submittingReview ? 'Submitting...' : 'Post Review'}
                    </button>
                  </form>

                  {/* Reviews List */}
                  {product.reviews && product.reviews.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                      {product.reviews.map((rev, i) => (
                        <div key={i} style={{ borderBottom: '1px solid var(--border-subtle)', paddingBottom: '12px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                            <span style={{ fontWeight: 700, fontSize: '0.88rem' }}>{rev.name}</span>
                            <div style={{ display: 'flex', gap: '2px' }}>
                              {[...Array(rev.rating || 5)].map((_, idx) => (
                                <Star key={idx} size={12} fill="#f59e0b" color="#f59e0b" />
                              ))}
                            </div>
                          </div>
                          <p style={{ fontSize: '0.85rem', color: 'var(--text-body)', lineHeight: 1.5 }}>
                            {rev.comment}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div style={{ fontSize: '0.86rem', color: 'var(--text-dim)', textAlign: 'center', padding: '16px' }}>
                      No reviews yet. Be the first to review this product!
                    </div>
                  )}
                </div>
              )}

              {/* Tab: Shipping */}
              {activeTab === 'shipping' && (
                <div className="glass-panel" style={{ padding: '20px', borderRadius: 'var(--radius-md)', fontSize: '0.88rem', color: 'var(--text-body)', lineHeight: 1.6 }}>
                  <p style={{ marginBottom: '10px' }}>
                    <strong>Express Shipping:</strong> Orders are dispatched from our automated fulfilment centers within 12 hours. Express delivery arrives within 1-2 business days.
                  </p>
                  <p>
                    <strong>30-Day Guarantee:</strong> If you are not completely delighted with your purchase, initiate an instant return through your profile for a 100% refund.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;
