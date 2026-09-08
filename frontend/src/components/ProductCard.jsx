import React from 'react';
import { Star, ShoppingCart, Eye, Check } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

const ProductCard = ({ product, onViewDetails }) => {
  const { addToCart, cartItems } = useCart();
  const { addToast } = useToast();

  const isAlreadyInCart = cartItems.some(
    (item) => item.product === (product._id || product.product)
  );

  const discountPercent =
    product.discountPrice && product.discountPrice < product.price
      ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
      : null;

  const effectivePrice = product.discountPrice || product.price;

  const handleAddToCart = (e) => {
    e.stopPropagation();
    addToCart(product, 1);
    addToast(`Added "${product.title}" to cart!`, 'success');
  };

  return (
    <div
      onClick={() => onViewDetails(product._id)}
      className="glass-panel"
      style={{
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        cursor: 'pointer',
        transition: 'all var(--transition-normal)',
        position: 'relative',
        borderRadius: 'var(--radius-lg)',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-6px)';
        e.currentTarget.style.boxShadow = '0 20px 40px rgba(0, 0, 0, 0.6), 0 0 20px rgba(99, 102, 241, 0.2)';
        e.currentTarget.style.borderColor = 'rgba(99, 102, 241, 0.4)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = 'var(--shadow-md)';
        e.currentTarget.style.borderColor = 'var(--border-subtle)';
      }}
    >
      {/* Top Badges */}
      <div
        style={{
          position: 'absolute',
          top: '12px',
          left: '12px',
          zIndex: 2,
          display: 'flex',
          gap: '6px',
        }}
      >
        {discountPercent && (
          <span className="badge badge-sale">
            {discountPercent}% OFF
          </span>
        )}
        {product.isFeatured && (
          <span className="badge badge-primary">
            Featured
          </span>
        )}
      </div>

      {/* Image Container with Zoom */}
      <div
        style={{
          width: '100%',
          height: '220px',
          overflow: 'hidden',
          backgroundColor: '#070a12',
          position: 'relative',
        }}
      >
        <img
          src={product.images[0] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80'}
          alt={product.title}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: 'transform 0.5s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'scale(1.08)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'scale(1)';
          }}
        />
      </div>

      {/* Card Content */}
      <div
        style={{
          padding: '18px',
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          justifyContent: 'space-between',
        }}
      >
        <div>
          {/* Brand & Category */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '6px',
            }}
          >
            <span
              style={{
                fontSize: '0.75rem',
                fontWeight: 700,
                color: 'var(--accent-cyan)',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}
            >
              {product.category}
            </span>
            <span
              style={{
                fontSize: '0.75rem',
                color: 'var(--text-dim)',
              }}
            >
              {product.brand}
            </span>
          </div>

          {/* Title */}
          <h3
            style={{
              fontSize: '1rem',
              fontWeight: 700,
              lineHeight: 1.4,
              marginBottom: '8px',
              color: 'var(--text-main)',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {product.title}
          </h3>

          {/* Rating */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              marginBottom: '14px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', color: '#f59e0b' }}>
              <Star size={14} fill="#f59e0b" />
              <span style={{ fontSize: '0.85rem', fontWeight: 700, marginLeft: '4px', color: '#f8fafc' }}>
                {product.rating ? product.rating.toFixed(1) : '4.5'}
              </span>
            </div>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>
              ({product.numReviews || 12} reviews)
            </span>
          </div>
        </div>

        {/* Pricing & Cart Action */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: '12px',
            borderTop: '1px solid rgba(255, 255, 255, 0.06)',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
              <span
                style={{
                  fontSize: '1.25rem',
                  fontWeight: 800,
                  fontFamily: 'var(--font-heading)',
                  color: '#ffffff',
                }}
              >
                ${effectivePrice.toFixed(2)}
              </span>
              {product.discountPrice > 0 && (
                <span
                  style={{
                    fontSize: '0.85rem',
                    color: 'var(--text-dim)',
                    textDecoration: 'line-through',
                  }}
                >
                  ${product.price.toFixed(2)}
                </span>
              )}
            </div>
            <div style={{ fontSize: '0.72rem', color: product.stock > 0 ? 'var(--accent-emerald)' : '#f43f5e' }}>
              {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
            </div>
          </div>

          <button
            onClick={handleAddToCart}
            disabled={product.stock <= 0}
            className={`btn btn-sm ${isAlreadyInCart ? 'btn-accent' : 'btn-primary'}`}
            style={{
              borderRadius: 'var(--radius-md)',
              padding: '8px 12px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
            title="Add to Shopping Cart"
          >
            {isAlreadyInCart ? (
              <>
                <Check size={15} />
                <span>In Cart</span>
              </>
            ) : (
              <>
                <ShoppingCart size={15} />
                <span>Add</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
