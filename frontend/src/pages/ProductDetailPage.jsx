import React, { useState, useEffect } from 'react';
import {
  Star,
  ShoppingCart,
  Zap,
  ArrowLeft,
  ShieldCheck,
  Truck,
  RotateCcw,
  Check,
  Send,
  User,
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

  const { addToCart } = useCart();
  const { user, isAuthenticated } = useAuth();
  const { addToast } = useToast();

  const fetchProduct = async () => {
    setLoading(true);
    try {
      const res = await fetch(`http://localhost:5000/api/products/${productId}`);
      const data = await res.json();
      if (data.success) {
        setProduct(data.product);
      }
    } catch (err) {
      console.error('Error fetching product details:', err);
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
      <div className="container" style={{ padding: '60px 24px' }}>
        <div className="skeleton" style={{ height: '500px', borderRadius: '20px' }} />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container" style={{ padding: '60px 24px', textAlign: 'center' }}>
        <h2>Product not found</h2>
        <button onClick={onBack} className="btn btn-secondary" style={{ marginTop: '16px' }}>
          Back to Shop
        </button>
      </div>
    );
  }

  const effectivePrice = product.discountPrice || product.price;
  const savings = product.discountPrice ? (product.price - product.discountPrice).toFixed(2) : null;

  const handleAddToCart = () => {
    addToCart(product, quantity);
    addToast(`Added ${quantity} × "${product.title}" to cart!`, 'success');
  };

  const handleBuyNow = () => {
    addToCart(product, quantity);
    onNavigateCheckout();
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      onOpenAuth();
      return;
    }
    if (!reviewComment.trim()) {
      addToast('Please enter a review comment', 'error');
      return;
    }

    setSubmittingReview(true);
    try {
      const res = await fetch(`http://localhost:5000/api/products/${product._id}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`,
        },
        body: JSON.stringify({ rating: reviewRating, comment: reviewComment }),
      });
      const data = await res.json();
      if (res.ok) {
        addToast('Review submitted successfully!', 'success');
        setReviewComment('');
        fetchProduct(); // reload reviews
      } else {
        addToast(data.message || 'Error submitting review', 'error');
      }
    } catch (err) {
      addToast('Failed to submit review', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="container animate-fade-in" style={{ padding: '40px 24px' }}>
      {/* Back button */}
      <button
        onClick={onBack}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          background: 'none',
          border: 'none',
          color: 'var(--text-muted)',
          fontSize: '0.9rem',
          fontWeight: 600,
          cursor: 'pointer',
          marginBottom: '28px',
          transition: 'color 0.15s ease',
        }}
        onMouseEnter={(e) => e.currentTarget.style.color = '#ffffff'}
        onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
      >
        <ArrowLeft size={16} />
        <span>Back to Catalog</span>
      </button>

      {/* Main Details Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
          gap: '48px',
          marginBottom: '60px',
        }}
      >
        {/* Left: Image Gallery */}
        <div>
          <div
            className="glass-panel"
            style={{
              borderRadius: '20px',
              overflow: 'hidden',
              height: '420px',
              backgroundColor: '#070a12',
              marginBottom: '16px',
            }}
          >
            <img
              src={product.images[selectedImageIndex] || product.images[0]}
              alt={product.title}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>

          {/* Thumbnails */}
          {product.images.length > 1 && (
            <div style={{ display: 'flex', gap: '12px' }}>
              {product.images.map((img, idx) => (
                <div
                  key={idx}
                  onClick={() => setSelectedImageIndex(idx)}
                  style={{
                    width: '80px',
                    height: '80px',
                    borderRadius: '12px',
                    overflow: 'hidden',
                    cursor: 'pointer',
                    border: selectedImageIndex === idx ? '2px solid var(--primary-500)' : '1px solid var(--border-subtle)',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Details & Purchase Actions */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
            <span className="badge badge-primary">{product.category}</span>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-dim)' }}>Brand: {product.brand}</span>
          </div>

          <h1 style={{ fontSize: '2.2rem', fontWeight: 800, marginBottom: '16px' }}>
            {product.title}
          </h1>

          {/* Rating */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', color: '#f59e0b' }}>
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  size={16}
                  fill={s <= Math.round(product.rating || 4.5) ? '#f59e0b' : 'none'}
                  color="#f59e0b"
                />
              ))}
              <span style={{ fontWeight: 700, marginLeft: '6px', color: '#ffffff' }}>
                {product.rating ? product.rating.toFixed(1) : '4.5'}
              </span>
            </div>
            <span style={{ color: 'var(--text-dim)', fontSize: '0.85rem' }}>
              ({product.numReviews || product.reviews?.length || 0} customer reviews)
            </span>
          </div>

          {/* Price */}
          <div
            style={{
              padding: '18px 24px',
              borderRadius: '16px',
              background: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid var(--border-subtle)',
              marginBottom: '24px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px' }}>
              <span style={{ fontSize: '2.4rem', fontWeight: 800, color: '#ffffff' }}>
                ${effectivePrice.toFixed(2)}
              </span>
              {product.discountPrice > 0 && (
                <span style={{ fontSize: '1.2rem', color: 'var(--text-dim)', textDecoration: 'line-through' }}>
                  ${product.price.toFixed(2)}
                </span>
              )}
            </div>
            {savings && (
              <div style={{ fontSize: '0.85rem', color: 'var(--accent-emerald)', fontWeight: 600, marginTop: '4px' }}>
                ⚡ You save ${savings} (Launch Promotion)
              </div>
            )}
            <div style={{ fontSize: '0.82rem', color: product.stock > 0 ? 'var(--accent-emerald)' : '#f43f5e', marginTop: '6px', fontWeight: 600 }}>
              {product.stock > 0 ? `✓ In Stock (${product.stock} units available)` : '✕ Currently Out of Stock'}
            </div>
          </div>

          {/* Description */}
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: 1.7, marginBottom: '28px' }}>
            {product.description}
          </p>

          {/* Quantity and Actions */}
          {product.stock > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '32px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <span style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-muted)' }}>Quantity:</span>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-md)',
                  }}
                >
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#ffffff',
                      padding: '8px 14px',
                      cursor: 'pointer',
                      fontSize: '1.1rem',
                    }}
                  >
                    -
                  </button>
                  <span style={{ padding: '0 12px', fontWeight: 700 }}>{quantity}</span>
                  <button
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#ffffff',
                      padding: '8px 14px',
                      cursor: 'pointer',
                      fontSize: '1.1rem',
                    }}
                  >
                    +
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
                <button
                  onClick={handleAddToCart}
                  className="btn btn-secondary btn-lg"
                  style={{ flex: 1, minWidth: '160px', display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  <ShoppingCart size={18} />
                  <span>Add to Cart</span>
                </button>
                <button
                  onClick={handleBuyNow}
                  className="btn btn-primary btn-lg"
                  style={{ flex: 1, minWidth: '160px', display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  <Zap size={18} />
                  <span>Buy Now</span>
                </button>
              </div>
            </div>
          )}

          {/* Guarantees Box */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '12px',
              padding: '16px',
              borderRadius: '12px',
              background: 'rgba(255, 255, 255, 0.02)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Truck size={18} color="var(--primary-500)" />
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Free over $100</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShieldCheck size={18} color="var(--accent-emerald)" />
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>2-Yr Warranty</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <RotateCcw size={18} color="var(--accent-cyan)" />
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>30-Day Return</span>
            </div>
          </div>
        </div>
      </div>

      {/* Specifications Table */}
      {product.specs && product.specs.length > 0 && (
        <section className="glass-panel" style={{ padding: '32px', borderRadius: '20px', marginBottom: '40px' }}>
          <h3 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '20px' }}>
            Technical Specifications
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
            {product.specs.map((spec, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  borderRadius: '10px',
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid rgba(255, 255, 255, 0.05)',
                }}
              >
                <span style={{ color: 'var(--text-dim)', fontSize: '0.88rem' }}>{spec.key}</span>
                <span style={{ color: '#ffffff', fontWeight: 600, fontSize: '0.88rem' }}>{spec.value}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Customer Reviews Section */}
      <section className="glass-panel" style={{ padding: '32px', borderRadius: '20px' }}>
        <h3 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '24px' }}>
          Customer Reviews & Ratings ({product.reviews?.length || 0})
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '36px' }}>
          {/* Reviews List */}
          <div>
            {(!product.reviews || product.reviews.length === 0) ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                No customer reviews yet. Be the first to review this product!
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {product.reviews.map((rev, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: '16px',
                      borderRadius: '12px',
                      background: 'rgba(255, 255, 255, 0.03)',
                      border: '1px solid rgba(255, 255, 255, 0.05)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div
                          style={{
                            width: '28px',
                            height: '28px',
                            borderRadius: '50%',
                            background: 'var(--primary-gradient)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                          }}
                        >
                          {rev.name ? rev.name[0] : 'U'}
                        </div>
                        <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{rev.name}</span>
                      </div>
                      <div style={{ display: 'flex', color: '#f59e0b' }}>
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            size={13}
                            fill={s <= rev.rating ? '#f59e0b' : 'none'}
                            color="#f59e0b"
                          />
                        ))}
                      </div>
                    </div>
                    <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                      "{rev.comment}"
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Write a Review Box */}
          <div
            style={{
              padding: '24px',
              borderRadius: '16px',
              background: 'rgba(255, 255, 255, 0.02)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <h4 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '14px' }}>
              Write a Review
            </h4>

            {isAuthenticated ? (
              <form onSubmit={handleReviewSubmit}>
                <div style={{ marginBottom: '14px' }}>
                  <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                    Rating (Stars)
                  </label>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        type="button"
                        key={s}
                        onClick={() => setReviewRating(s)}
                        style={{
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          padding: '2px',
                        }}
                      >
                        <Star
                          size={22}
                          fill={s <= reviewRating ? '#f59e0b' : 'none'}
                          color="#f59e0b"
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Your Review</label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Share your experience with this product..."
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    className="form-control"
                    style={{ resize: 'vertical' }}
                  />
                </div>

                <button
                  type="submit"
                  disabled={submittingReview}
                  className="btn btn-primary btn-sm"
                  style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '10px' }}
                >
                  <Send size={14} />
                  <span>{submittingReview ? 'Submitting...' : 'Submit Review'}</span>
                </button>
              </form>
            ) : (
              <div style={{ textAlign: 'center', padding: '20px 0' }}>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '14px' }}>
                  Please sign in to share your customer feedback on this product.
                </p>
                <button
                  onClick={onOpenAuth}
                  className="btn btn-primary btn-sm"
                >
                  Sign In to Review
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default ProductDetailPage;
