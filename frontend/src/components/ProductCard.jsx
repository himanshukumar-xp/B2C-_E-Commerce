import React, { useState } from 'react';
import { Star, ShoppingCart, Heart, Check, Zap, Sparkles } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

const ProductCard = ({ product, onViewDetails }) => {
  const { addToCart, cartItems, toggleWishlist, isWishlisted } = useCart();
  const { addToast } = useToast();
  const [isHovered, setIsHovered] = useState(false);

  const isAlreadyInCart = cartItems.some(
    (item) => item.product === (product._id || product.product)
  );

  const discountPercent =
    product.discountPrice && product.discountPrice < product.price
      ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
      : null;

  const effectivePrice = product.discountPrice || product.price;
  const wishlisted = isWishlisted(product._id);
  const mainImage = Array.isArray(product.images) && product.images.length > 0 ? product.images[0] : (product.image || '');

  const handleAddToCart = (e) => {
    e.stopPropagation();
    addToCart(product, 1);
    addToast(`Added "${product.title}" to cart!`, 'success');
  };

  const handleWishlistClick = (e) => {
    e.stopPropagation();
    toggleWishlist(product._id);
    if (!wishlisted) {
      addToast(`Saved "${product.title}" to your Wishlist!`, 'success');
    } else {
      addToast(`Removed from Wishlist`, 'info');
    }
  };

  return (
    <div
      onClick={() => onViewDetails(product._id)}
      className="glass-card"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        cursor: 'pointer',
        position: 'relative',
        borderRadius: 'var(--radius-lg)',
        backgroundColor: 'var(--bg-card)',
        border: `1px solid ${isHovered ? 'var(--border-focus)' : 'var(--border-subtle)'}`,
        transform: isHovered ? 'translateY(-6px)' : 'translateY(0)',
        boxShadow: isHovered ? 'var(--shadow-card-hover)' : 'var(--shadow-card)',
        transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        height: '100%',
      }}
    >
      {/* Top Floating Badges */}
      <div
        style={{
          position: 'absolute',
          top: '12px',
          left: '12px',
          zIndex: 3,
          display: 'flex',
          flexDirection: 'column',
          gap: '6px',
          pointerEvents: 'none',
        }}
      >
        {discountPercent ? (
          <span
            style={{
              backgroundColor: 'var(--accent-rose)',
              color: '#ffffff',
              fontSize: '0.72rem',
              fontWeight: 800,
              padding: '3px 8px',
              borderRadius: 'var(--radius-full)',
              letterSpacing: '0.02em',
              boxShadow: '0 2px 8px rgba(244, 63, 94, 0.4)',
              backdropFilter: 'blur(8px)',
            }}
          >
            -{discountPercent}% OFF
          </span>
        ) : null}

        {product.isFeatured && (
          <span
            style={{
              backgroundColor: 'var(--primary)',
              color: '#ffffff',
              fontSize: '0.68rem',
              fontWeight: 800,
              padding: '3px 8px',
              borderRadius: 'var(--radius-full)',
              boxShadow: '0 2px 8px rgba(99, 102, 241, 0.4)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '3px',
            }}
          >
            <Sparkles size={11} /> FEATURED
          </span>
        )}
      </div>

      {/* Floating Wishlist Button */}
      <button
        onClick={handleWishlistClick}
        title={wishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
        style={{
          position: 'absolute',
          top: '12px',
          right: '12px',
          zIndex: 4,
          width: '36px',
          height: '36px',
          borderRadius: '50%',
          border: '1px solid var(--border-subtle)',
          backgroundColor: wishlisted ? 'rgba(244, 63, 94, 0.15)' : 'var(--bg-glass)',
          backdropFilter: 'blur(10px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          transition: 'all 0.2s',
          boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'scale(1.12)';
          e.currentTarget.style.borderColor = 'var(--accent-rose)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'scale(1)';
          e.currentTarget.style.borderColor = 'var(--border-subtle)';
        }}
      >
        <Heart
          size={18}
          color={wishlisted ? '#f43f5e' : 'var(--text-body)'}
          fill={wishlisted ? '#f43f5e' : 'none'}
        />
      </button>

      {/* Image Showcase */}
      <div
        style={{
          width: '100%',
          height: '220px',
          backgroundColor: 'var(--bg-subtle)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          overflow: 'hidden',
          padding: '16px',
        }}
      >
        <img
          src={mainImage}
          alt={product.title}
          loading="lazy"
          style={{
            maxWidth: '92%',
            maxHeight: '92%',
            objectFit: 'contain',
            transform: isHovered ? 'scale(1.08)' : 'scale(1)',
            transition: 'transform 0.45s cubic-bezier(0.16, 1, 0.3, 1)',
            filter: 'drop-shadow(0 8px 16px rgba(0,0,0,0.12))',
          }}
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80';
          }}
        />

        {/* Quick Add Overlay on Hover */}
        <div
          style={{
            position: 'absolute',
            bottom: '10px',
            left: '12px',
            right: '12px',
            opacity: isHovered ? 1 : 0,
            transform: isHovered ? 'translateY(0)' : 'translateY(8px)',
            transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
            zIndex: 3,
          }}
        >
          <button
            onClick={handleAddToCart}
            className="btn btn-primary btn-sm"
            style={{
              width: '100%',
              borderRadius: 'var(--radius-full)',
              backdropFilter: 'blur(12px)',
              padding: '8px 14px',
              fontSize: '0.84rem',
            }}
          >
            {isAlreadyInCart ? (
              <>
                <Check size={14} /> Added to Bag
              </>
            ) : (
              <>
                <ShoppingCart size={14} /> Quick Add
              </>
            )}
          </button>
        </div>
      </div>

      {/* Card Body */}
      <div
        style={{
          padding: '16px',
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          justifyContent: 'space-between',
          gap: '10px',
        }}
      >
        <div>
          {/* Brand & Stock Status */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
            <span
              style={{
                fontSize: '0.72rem',
                fontWeight: 700,
                color: 'var(--text-dim)',
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
              }}
            >
              {product.brand || 'Nexus Luxe'}
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <span className="pulse-dot" />
              <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)', fontWeight: 600 }}>
                {product.stock > 0 ? 'In Stock' : 'Out of Stock'}
              </span>
            </div>
          </div>

          {/* Title */}
          <h3
            title={product.title}
            style={{
              fontSize: '0.98rem',
              fontWeight: 700,
              color: 'var(--text-main)',
              lineHeight: 1.35,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              minHeight: '2.7em',
              marginBottom: '8px',
            }}
          >
            {product.title}
          </h3>

          {/* Rating Pill & Assured Badge */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '8px' }}>
            <div className="rating-pill">
              <span>{product.rating ? Number(product.rating).toFixed(1) : '4.8'}</span>
              <Star size={11} fill="#ffffff" color="#ffffff" />
            </div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
              ({product.numReviews || 34})
            </span>
            <span className="assured-badge">
              <Zap size={10} className="star-icon" /> NEXUS PRIME
            </span>
          </div>
        </div>

        {/* Pricing & Savings */}
        <div
          style={{
            borderTop: '1px solid var(--border-subtle)',
            paddingTop: '10px',
            display: 'flex',
            alignItems: 'baseline',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
              <span
                style={{
                  fontSize: '1.25rem',
                  fontWeight: 800,
                  fontFamily: 'var(--font-heading)',
                  color: 'var(--text-main)',
                }}
              >
                ${Number(effectivePrice).toFixed(2)}
              </span>
              {product.discountPrice && product.discountPrice < product.price && (
                <span
                  style={{
                    fontSize: '0.84rem',
                    color: 'var(--text-dim)',
                    textDecoration: 'line-through',
                  }}
                >
                  ${Number(product.price).toFixed(2)}
                </span>
              )}
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--accent-emerald)', fontWeight: 600, marginTop: '2px' }}>
              Free Express Shipping
            </div>
          </div>

          <div
            style={{
              fontSize: '0.75rem',
              color: 'var(--primary)',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: '3px',
            }}
          >
            <span>View</span> &rarr;
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
