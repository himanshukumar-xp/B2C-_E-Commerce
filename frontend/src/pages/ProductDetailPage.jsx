import React, { useState, useEffect, useCallback } from 'react';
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

  // Flipkart Pincode Delivery Checker
  const [pincode, setPincode] = useState('98101');
  const [pincodeChecked, setPincodeChecked] = useState(true);

  const { addToCart, toggleWishlist, isWishlisted } = useCart();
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
      <div style={{ backgroundColor: '#f1f2f4', minHeight: '80vh', padding: '30px 0' }}>
        <div className="container">
          <div className="skeleton" style={{ height: '560px', backgroundColor: '#ffffff', borderRadius: '4px' }} />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div style={{ backgroundColor: '#f1f2f4', minHeight: '80vh', padding: '50px 0' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <h2>Product not found</h2>
          <button onClick={onBack} className="btn btn-primary" style={{ marginTop: '16px' }}>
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

  const handleAddToCart = () => {
    addToCart(product, quantity);
    addToast(`Added ${quantity} × "${product.title}" to cart!`, 'success');
  };

  const handleBuyNow = () => {
    addToCart(product, quantity);
    onNavigateCheckout();
  };

  const handlePincodeCheck = (e) => {
    e.preventDefault();
    if (!pincode || pincode.trim().length < 4) {
      addToast('Please enter a valid 5-6 digit delivery pincode', 'error');
      return;
    }
    setPincodeChecked(true);
    addToast(`Delivery available to pincode ${pincode}!`, 'success');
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
        fetchProduct();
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
    <div style={{ backgroundColor: '#f1f2f4', minHeight: '90vh', padding: '16px 0 40px' }}>
      <div className="container">
        {/* Breadcrumbs Navigation */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '0.8rem',
            color: '#878787',
            marginBottom: '12px',
          }}
        >
          <button
            onClick={onBack}
            style={{
              background: 'none',
              border: 'none',
              color: '#2874f0',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              fontWeight: 600,
            }}
          >
            <ArrowLeft size={14} />
            <span>Back</span>
          </button>
          <span>/</span>
          <span>Home</span>
          <ChevronRight size={12} />
          <span>{product.category}</span>
          <ChevronRight size={12} />
          <span>{product.brand}</span>
          <ChevronRight size={12} />
          <span style={{ color: '#212121', fontWeight: 600, maxWidth: '280px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {product.title}
          </span>
        </div>

        {/* Main Flipkart Desktop Card Container */}
        <div
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '4px',
            border: '1px solid #e5e7eb',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
            padding: '24px',
            display: 'grid',
            gridTemplateColumns: '460px 1fr',
            gap: '36px',
            alignItems: 'start',
            marginBottom: '20px',
          }}
        >
          {/* Left Column: Sticky Gallery & Action Buttons */}
          <div style={{ position: 'sticky', top: '130px' }}>
            {/* Main Image Box */}
            <div
              style={{
                border: '1px solid #e2e8f0',
                borderRadius: '4px',
                padding: '20px',
                height: '420px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
                backgroundColor: '#ffffff',
                marginBottom: '16px',
              }}
            >
              {/* Wishlist Button in Image Corner */}
              <button
                onClick={() => toggleWishlist(product._id)}
                style={{
                  position: 'absolute',
                  top: '12px',
                  right: '12px',
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  backgroundColor: '#ffffff',
                  border: '1px solid #e2e8f0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.08)',
                }}
              >
                <Heart size={18} color={wishlisted ? '#e11d48' : '#94a3b8'} fill={wishlisted ? '#e11d48' : 'none'} />
              </button>

              <img
                src={product.images[selectedImageIndex] || product.images[0]}
                alt={product.title}
                style={{
                  maxHeight: '100%',
                  maxWidth: '100%',
                  objectFit: 'contain',
                }}
              />
            </div>

            {/* Image Thumbnails Strip */}
            {product.images.length > 1 && (
              <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', overflowX: 'auto' }}>
                {product.images.map((img, idx) => (
                  <div
                    key={idx}
                    onClick={() => setSelectedImageIndex(idx)}
                    style={{
                      width: '64px',
                      height: '64px',
                      borderRadius: '3px',
                      border: selectedImageIndex === idx ? '2px solid #2874f0' : '1px solid #e2e8f0',
                      padding: '4px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: '#ffffff',
                    }}
                  >
                    <img src={img} alt="" style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain' }} />
                  </div>
                ))}
              </div>
            )}

            {/* Quantity Stepper */}
            {product.stock > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px', padding: '0 4px' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#4b5563' }}>Select Quantity:</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '50%',
                      border: '1px solid #d1d5db',
                      backgroundColor: '#ffffff',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 700,
                    }}
                  >
                    <Minus size={13} />
                  </button>
                  <span style={{ width: '32px', textAlign: 'center', fontWeight: 700, fontSize: '0.9rem' }}>
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(product.stock || 10, q + 1))}
                    style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '50%',
                      border: '1px solid #d1d5db',
                      backgroundColor: '#ffffff',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 700,
                    }}
                  >
                    <Plus size={13} />
                  </button>
                </div>
              </div>
            )}

            {/* Flipkart Action Buttons (Amber ADD TO CART & Orange BUY NOW) */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <button
                onClick={handleAddToCart}
                disabled={product.stock <= 0}
                className="btn btn-cart btn-lg"
                style={{
                  borderRadius: '2px',
                  letterSpacing: '0.02em',
                }}
              >
                <ShoppingCart size={18} />
                <span>ADD TO CART</span>
              </button>

              <button
                onClick={handleBuyNow}
                disabled={product.stock <= 0}
                className="btn btn-buy-now btn-lg"
                style={{
                  borderRadius: '2px',
                  letterSpacing: '0.02em',
                }}
              >
                <Zap size={18} />
                <span>BUY NOW</span>
              </button>
            </div>
          </div>

          {/* Right Column: Details, Offers & Pincode Checker */}
          <div>
            {/* Brand & Category */}
            <div style={{ fontSize: '0.8rem', color: '#878787', fontWeight: 600, textTransform: 'uppercase', marginBottom: '4px' }}>
              {product.brand} • {product.category}
            </div>

            {/* Product Title */}
            <h1
              style={{
                fontSize: '1.4rem',
                fontWeight: 600,
                color: '#212121',
                lineHeight: 1.35,
                marginBottom: '10px',
              }}
            >
              {product.title}
            </h1>

            {/* Flipkart Rating & Assured Badge */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                marginBottom: '16px',
                flexWrap: 'wrap',
              }}
            >
              <div className="rating-pill">
                <span>{product.rating ? product.rating.toFixed(1) : '4.5'}</span>
                <Star size={12} fill="#ffffff" color="#ffffff" />
              </div>

              <span style={{ fontSize: '0.85rem', color: '#878787', fontWeight: 600 }}>
                {product.numReviews || 48} Ratings & {product.reviews?.length || 12} Reviews
              </span>

              {/* Nexus Assured Badge */}
              <div className="assured-badge" title="Nexus Assured: Quality Checked & Guaranteed">
                <span>Nexus</span>
                <span className="star-icon">✦</span>
                <span>Assured</span>
              </div>
            </div>

            {/* Flipkart Special Price Callout */}
            <div style={{ fontSize: '0.78rem', color: '#388e3c', fontWeight: 700, marginBottom: '4px' }}>
              Special price
            </div>

            {/* Pricing Details */}
            <div
              style={{
                display: 'flex',
                alignItems: 'baseline',
                gap: '12px',
                marginBottom: '16px',
                flexWrap: 'wrap',
              }}
            >
              <span
                style={{
                  fontSize: '1.85rem',
                  fontWeight: 800,
                  color: '#212121',
                  letterSpacing: '-0.02em',
                }}
              >
                ${effectivePrice.toFixed(2)}
              </span>

              {product.discountPrice > 0 && (
                <>
                  <span
                    style={{
                      fontSize: '1rem',
                      color: '#878787',
                      textDecoration: 'line-through',
                    }}
                  >
                    ${product.price.toFixed(2)}
                  </span>

                  {discountPercent && (
                    <span
                      style={{
                        fontSize: '1rem',
                        color: '#388e3c',
                        fontWeight: 700,
                      }}
                    >
                      {discountPercent}% off
                    </span>
                  )}
                </>
              )}
            </div>

            {/* Stock status */}
            <div style={{ fontSize: '0.85rem', fontWeight: 700, color: product.stock > 0 ? '#16a34a' : '#dc2626', marginBottom: '20px' }}>
              {product.stock > 0 ? `In Stock (${product.stock} units left)` : 'Currently Out of Stock'}
            </div>

            {/* Flipkart "Available Offers" Section */}
            <div
              style={{
                borderTop: '1px solid #f1f5f9',
                borderBottom: '1px solid #f1f5f9',
                padding: '16px 0',
                marginBottom: '20px',
              }}
            >
              <div style={{ fontSize: '0.92rem', fontWeight: 800, color: '#212121', marginBottom: '12px' }}>
                Available Offers
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '0.85rem' }}>
                  <Tag size={16} color="#388e3c" style={{ marginTop: '2px', flexShrink: 0 }} />
                  <span>
                    <strong>Bank Offer:</strong> 10% instant discount on HDFC/ICICI Credit Cards up to $50. <span style={{ color: '#2874f0', cursor: 'pointer', fontWeight: 600 }}>T&C</span>
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '0.85rem' }}>
                  <Tag size={16} color="#388e3c" style={{ marginTop: '2px', flexShrink: 0 }} />
                  <span>
                    <strong>Special Price:</strong> Get extra 20% off using coupon code <strong style={{ color: '#2874f0' }}>SAVE20</strong> at checkout.
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '0.85rem' }}>
                  <Tag size={16} color="#388e3c" style={{ marginTop: '2px', flexShrink: 0 }} />
                  <span>
                    <strong>Partner Offer:</strong> Earn <strong>50 SuperCoins</strong> with this purchase to redeem for future discounts.
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '0.85rem' }}>
                  <Tag size={16} color="#388e3c" style={{ marginTop: '2px', flexShrink: 0 }} />
                  <span>
                    <strong>No Cost EMI:</strong> Available on leading bank credit cards starting at $22/month. <span style={{ color: '#2874f0', cursor: 'pointer', fontWeight: 600 }}>View Plans</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Flipkart Delivery Pincode Checker */}
            <div
              style={{
                backgroundColor: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: '4px',
                padding: '16px 20px',
                marginBottom: '24px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', fontWeight: 700, color: '#212121', marginBottom: '10px' }}>
                <MapPin size={16} color="#2874f0" />
                <span>Delivery & COD Availability</span>
              </div>

              <form onSubmit={handlePincodeCheck} style={{ display: 'flex', gap: '8px', maxWidth: '340px', marginBottom: '12px' }}>
                <input
                  type="text"
                  placeholder="Enter Delivery Pincode"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  style={{
                    flex: 1,
                    padding: '8px 12px',
                    border: '1px solid #d1d5db',
                    borderRadius: '2px',
                    fontSize: '0.88rem',
                    outline: 'none',
                  }}
                />
                <button
                  type="submit"
                  style={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #2874f0',
                    color: '#2874f0',
                    fontWeight: 700,
                    padding: '8px 16px',
                    borderRadius: '2px',
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                  }}
                >
                  Check
                </button>
              </form>

              {pincodeChecked && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.82rem', color: '#334155' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Truck size={14} color="#16a34a" />
                    <span><strong>Delivery by Tomorrow, 5:00 PM</strong> | <span style={{ color: '#16a34a', fontWeight: 700 }}>Free Delivery</span></span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Check size={14} color="#16a34a" />
                    <span>Cash on Delivery available</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <RotateCcw size={14} color="#2874f0" />
                    <span>7 Days Replacement Policy</span>
                  </div>
                </div>
              )}
            </div>

            {/* Description */}
            <div style={{ marginBottom: '24px' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#212121', marginBottom: '8px' }}>
                Product Overview
              </h3>
              <p style={{ color: '#4b5563', fontSize: '0.92rem', lineHeight: 1.6 }}>
                {product.description}
              </p>
            </div>

            {/* Technical Specifications Table (Flipkart Style) */}
            {product.specs && product.specs.length > 0 && (
              <div style={{ marginBottom: '32px' }}>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#212121', marginBottom: '12px' }}>
                  Specifications
                </h3>

                <div style={{ border: '1px solid #e5e7eb', borderRadius: '4px', overflow: 'hidden' }}>
                  {product.specs.map((spec, i) => (
                    <div
                      key={i}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '180px 1fr',
                        padding: '10px 16px',
                        backgroundColor: i % 2 === 0 ? '#f8fafc' : '#ffffff',
                        borderBottom: i < product.specs.length - 1 ? '1px solid #f1f5f9' : 'none',
                        fontSize: '0.88rem',
                      }}
                    >
                      <span style={{ color: '#878787', fontWeight: 500 }}>{spec.key}</span>
                      <span style={{ color: '#212121', fontWeight: 600 }}>{spec.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Ratings & Customer Reviews Section */}
            <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#212121' }}>
                  Ratings & Reviews
                </h3>
                <div className="rating-pill" style={{ fontSize: '0.9rem', padding: '4px 10px' }}>
                  <span>{product.rating ? product.rating.toFixed(1) : '4.5'}</span>
                  <Star size={13} fill="#ffffff" color="#ffffff" />
                </div>
              </div>

              {/* Review Input Box */}
              <form
                onSubmit={handleReviewSubmit}
                style={{
                  backgroundColor: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '4px',
                  padding: '16px',
                  marginBottom: '20px',
                }}
              >
                <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#212121', marginBottom: '8px' }}>
                  Write a Customer Review
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                  <span style={{ fontSize: '0.82rem', color: '#64748b' }}>Your Rating:</span>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={20}
                      fill={star <= reviewRating ? '#f59e0b' : 'none'}
                      color="#f59e0b"
                      style={{ cursor: 'pointer' }}
                      onClick={() => setReviewRating(star)}
                    />
                  ))}
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    type="text"
                    placeholder="Share details of your experience with this item..."
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    style={{
                      flex: 1,
                      padding: '9px 14px',
                      border: '1px solid #d1d5db',
                      borderRadius: '2px',
                      fontSize: '0.88rem',
                      outline: 'none',
                      backgroundColor: '#ffffff',
                    }}
                  />
                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="btn btn-primary btn-sm"
                    style={{ borderRadius: '2px', fontWeight: 700 }}
                  >
                    <Send size={14} />
                    <span>Submit</span>
                  </button>
                </div>
              </form>

              {/* Existing Reviews List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {product.reviews && product.reviews.length > 0 ? (
                  product.reviews.map((rev, i) => (
                    <div
                      key={i}
                      style={{
                        padding: '14px',
                        borderBottom: '1px solid #f1f5f9',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                        <div className="rating-pill" style={{ fontSize: '0.72rem', padding: '2px 6px' }}>
                          <span>{rev.rating}</span>
                          <Star size={10} fill="#ffffff" color="#ffffff" />
                        </div>
                        <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#212121' }}>
                          {rev.name}
                        </span>
                        <span style={{ fontSize: '0.74rem', color: '#16a34a', fontWeight: 600 }}>
                          ✓ Certified Buyer
                        </span>
                      </div>
                      <p style={{ fontSize: '0.86rem', color: '#4b5563', lineHeight: 1.5 }}>
                        {rev.comment}
                      </p>
                    </div>
                  ))
                ) : (
                  <div style={{ fontSize: '0.85rem', color: '#878787', fontStyle: 'italic', padding: '10px 0' }}>
                    Be the first customer to review this Nexus Assured product!
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;
