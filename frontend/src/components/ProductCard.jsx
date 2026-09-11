import React from 'react';
import { Star, ShoppingCart, Heart, Check, Zap } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

const ProductCard = ({ product, onViewDetails }) => {
  const { addToCart, cartItems, toggleWishlist, isWishlisted } = useCart();
  const { addToast } = useToast();

  const isAlreadyInCart = cartItems.some(
    (item) => item.product === (product._id || product.product)
  );

  const discountPercent =
    product.discountPrice && product.discountPrice < product.price
      ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
      : null;

  const effectivePrice = product.discountPrice || product.price;
  const wishlisted = isWishlisted(product._id);

  const handleAddToCart = (e) => {
    e.stopPropagation();
    addToCart(product, 1);
    addToast(`Added "${product.title}" to cart!`, 'success');
  };

  const handleWishlistClick = (e) => {
    e.stopPropagation();
    toggleWishlist(product._id);
    if (!wishlisted) {
      addToast(`Added to your Wishlist!`, 'success');
    } else {
      addToast(`Removed from Wishlist`, 'info');
    }
  };

  return (
    <div
      onClick={() => onViewDetails(product._id)}
      className="card-panel"
      style={{
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        position: 'relative',
        borderRadius: '8px',
        backgroundColor: '#ffffff',
        border: '1px solid #e5e7eb',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-3px)';
        e.currentTarget.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.09)';
        e.currentTarget.style.borderColor = '#cbd5e1';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '0 1px 4px rgba(0, 0, 0, 0.06)';
        e.currentTarget.style.borderColor = '#e5e7eb';
      }}
    >
      {/* Top Discount Tag */}
      <div
        style={{
          position: 'absolute',
          top: '10px',
          left: '10px',
          zIndex: 2,
          display: 'flex',
          flexDirection: 'column',
          gap: '4px',
        }}
      >
        {discountPercent ? (
          <span
            style={{
              backgroundColor: '#388e3c',
              color: '#ffffff',
              fontSize: '0.72rem',
              fontWeight: 800,
              padding: '2px 6px',
              borderRadius: '3px',
              letterSpacing: '0.02em',
            }}
          >
            {discountPercent}% OFF
          </span>
        ) : null}
        {product.isFeatured && (
          <span
            style={{
              backgroundColor: '#2874f0',
              color: '#ffffff',
              fontSize: '0.68rem',
              fontWeight: 700,
              padding: '2px 6px',
              borderRadius: '3px',
            }}
          >
            POPULAR
          </span>
        )}
      </div>

      {/* Wishlist Heart Button (Flipkart Style) */}
      <button
        onClick={handleWishlistClick}
        aria-label="Wishlist"
        style={{
          position: 'absolute',
          top: '10px',
          right: '10px',
          zIndex: 2,
          width: '32px',
          height: '32px',
          borderRadius: '50%',
          backgroundColor: '#ffffff',
          border: '1px solid #e2e8f0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          boxShadow: '0 2px 6px rgba(0,0,0,0.08)',
          transition: 'transform 0.15s ease, background-color 0.15s ease',
        }}
        onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
        onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
      >
        <Heart
          size={16}
          color={wishlisted ? '#e11d48' : '#94a3b8'}
          fill={wishlisted ? '#e11d48' : 'none'}
        />
      </button>

      {/* Image Area with clean white/subtle container */}
      <div
        style={{
          width: '100%',
          height: '210px',
          overflow: 'hidden',
          backgroundColor: '#ffffff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '14px',
          position: 'relative',
          borderBottom: '1px solid #f1f5f9',
        }}
      >
        <img
          src={product.images[0] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80'}
          alt={product.title}
          style={{
            maxHeight: '100%',
            maxWidth: '100%',
            objectFit: 'contain',
            transition: 'transform 0.3s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'scale(1.05)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'scale(1)';
          }}
        />
      </div>

      {/* Card Body */}
      <div
        style={{
          padding: '14px 16px 16px',
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          justifyContent: 'space-between',
        }}
      >
        <div>
          {/* Brand Name */}
          <div
            style={{
              fontSize: '0.75rem',
              color: '#878787',
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
              marginBottom: '3px',
            }}
          >
            {product.brand || product.category}
          </div>

          {/* Product Title */}
          <h3
            style={{
              fontSize: '0.92rem',
              fontWeight: 600,
              lineHeight: 1.35,
              marginBottom: '8px',
              color: '#212121',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              minHeight: '2.5rem',
            }}
            title={product.title}
          >
            {product.title}
          </h3>

          {/* Flipkart Rating Pill & Assured Badge */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '10px',
              flexWrap: 'wrap',
            }}
          >
            <div className="rating-pill">
              <span>{product.rating ? product.rating.toFixed(1) : '4.4'}</span>
              <Star size={11} fill="#ffffff" color="#ffffff" />
            </div>
            <span style={{ fontSize: '0.78rem', color: '#878787', fontWeight: 500 }}>
              ({product.numReviews || 34})
            </span>

            {/* Nexus Assured Badge */}
            <div className="assured-badge" title="Nexus Assured: Quality Tested & Fast Dispatched">
              <span>Nexus</span>
              <span className="star-icon">✦</span>
              <span>Assured</span>
            </div>
          </div>
        </div>

        <div>
          {/* Pricing Row */}
          <div
            style={{
              display: 'flex',
              alignItems: 'baseline',
              gap: '8px',
              flexWrap: 'wrap',
              marginBottom: '4px',
            }}
          >
            <span
              style={{
                fontSize: '1.25rem',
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
                    fontSize: '0.85rem',
                    color: '#878787',
                    textDecoration: 'line-through',
                  }}
                >
                  ${product.price.toFixed(2)}
                </span>
                {discountPercent && (
                  <span
                    style={{
                      fontSize: '0.82rem',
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

          {/* Delivery & Stock Info */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: '0.74rem',
              color: '#64748b',
              marginBottom: '12px',
            }}
          >
            <span style={{ color: '#2874f0', fontWeight: 600 }}>Free delivery</span>
            <span style={{ color: product.stock > 0 ? '#16a34a' : '#dc2626', fontWeight: 600 }}>
              {product.stock > 0 ? (product.stock < 5 ? `Only ${product.stock} left!` : 'In Stock') : 'Out of Stock'}
            </span>
          </div>

          {/* Add to Cart Button */}
          <button
            onClick={handleAddToCart}
            disabled={product.stock <= 0}
            className={`btn btn-sm ${isAlreadyInCart ? 'btn-accent' : 'btn-cart'}`}
            style={{
              width: '100%',
              borderRadius: '4px',
              padding: '8px 12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              fontWeight: 700,
            }}
          >
            {isAlreadyInCart ? (
              <>
                <Check size={14} />
                <span>GO TO CART</span>
              </>
            ) : (
              <>
                <ShoppingCart size={14} />
                <span>ADD TO CART</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
