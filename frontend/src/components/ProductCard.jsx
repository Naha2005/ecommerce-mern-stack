import React, { useContext } from 'react';
import { CartContext } from '../context/CartContext';
import { Star, ShoppingCart, Heart } from 'lucide-react';
// NEW CODE START
import { WishlistContext } from '../context/WishlistContext';
import { CompareContext } from '../context/CompareContext';
// NEW CODE END

const ProductCard = ({ product, setPage }) => {
  const { addToCart } = useContext(CartContext);
  // NEW CODE START
  const { addToWishlist, removeFromWishlist, isInWishlist } = useContext(WishlistContext);
  const { addToCompare, removeFromCompare, isInCompare } = useContext(CompareContext);
  // NEW CODE END

  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalf = rating % 1 >= 0.5;

    for (let i = 1; i <= 5; i++) {
      if (i <= fullStars) {
        stars.push(<Star key={i} size={14} fill="var(--secondary)" color="var(--secondary)" />);
      } else if (i === fullStars + 1 && hasHalf) {
        stars.push(
          <div key={i} style={{ position: 'relative', display: 'inline-block', width: '14px', height: '14px' }}>
            <Star size={14} color="var(--text-muted)" style={{ position: 'absolute' }} />
            <div style={{ width: '50%', overflow: 'hidden', position: 'absolute' }}>
              <Star size={14} fill="var(--secondary)" color="var(--secondary)" />
            </div>
          </div>
        );
      } else {
        stars.push(<Star key={i} size={14} color="var(--text-muted)" />);
      }
    }
    return stars;
  };

  const isOutOfStock = product.countInStock <= 0;

  return (
    <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Image container */}
      <div 
        onClick={() => setPage('product', product._id)}
        style={{ 
          position: 'relative', 
          width: '100%', 
          paddingBottom: '80%', // 5:4 aspect ratio
          overflow: 'hidden', 
          cursor: 'pointer',
          background: 'rgba(255,255,255,0.02)'
        }}
      >
        <img 
          src={product.imageUrl} 
          alt={product.name} 
          loading="lazy"
          style={{ 
            position: 'absolute', 
            top: 0, 
            left: 0, 
            width: '100%', 
            height: '100%', 
            objectFit: 'cover',
            transition: 'transform 0.5s cubic-bezier(0.25, 0.8, 0.25, 1)'
          }}
          onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
          onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
        />
        <span style={{
          position: 'absolute',
          top: '12px',
          left: '12px',
          background: 'rgba(10, 11, 22, 0.75)',
          backdropFilter: 'blur(4px)',
          border: '1px solid var(--border-glass)',
          padding: '4px 8px',
          borderRadius: '4px',
          fontSize: '0.75rem',
          fontWeight: 600,
          color: 'var(--text-secondary)'
        }}>
          {product.category}
        </span>

        {/* NEW CODE START */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            if (isInWishlist(product._id)) {
              removeFromWishlist(product._id);
            } else {
              addToWishlist(product);
            }
          }}
          style={{
            position: 'absolute',
            top: '12px',
            right: '12px',
            background: 'rgba(10, 11, 22, 0.75)',
            backdropFilter: 'blur(4px)',
            border: '1px solid var(--border-glass)',
            padding: '6px',
            borderRadius: '50%',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: isInWishlist(product._id) ? 'var(--accent)' : 'var(--text-secondary)',
            zIndex: 5,
            transition: 'var(--transition-smooth)'
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.borderColor = 'var(--primary)';
            e.currentTarget.style.transform = 'scale(1.1)';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.borderColor = 'var(--border-glass)';
            e.currentTarget.style.transform = 'scale(1)';
          }}
        >
          <Heart size={14} fill={isInWishlist(product._id) ? 'var(--accent)' : 'none'} />
        </button>
        {/* NEW CODE END */}
      </div>

      {/* Info details */}
      <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', flexGrow: 1, gap: '10px' }}>
        <h3 
          onClick={() => setPage('product', product._id)}
          style={{ 
            fontSize: '1.05rem', 
            fontWeight: 600, 
            cursor: 'pointer', 
            lineHeight: 1.4,
            height: '42px',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            transition: 'color var(--transition-smooth)'
          }}
          onMouseOver={(e) => e.currentTarget.style.color = 'var(--secondary)'}
          onMouseOut={(e) => e.currentTarget.style.color = 'inherit'}
        >
          {product.name}
        </h3>

        {/* Rating stars & Compare checkbox */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '6px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <div style={{ display: 'flex', gap: '2px' }}>{renderStars(product.rating || 0)}</div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>({product.numReviews || 0})</span>
          </div>

          {/* NEW CODE START */}
          <label style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '4px', 
            fontSize: '0.75rem', 
            color: 'var(--text-secondary)',
            cursor: 'pointer',
            margin: 0,
            textTransform: 'none',
            letterSpacing: 'normal'
          }}>
            <input 
              type="checkbox" 
              checked={isInCompare(product._id)}
              onChange={() => {
                if (isInCompare(product._id)) {
                  removeFromCompare(product._id);
                } else {
                  addToCompare(product);
                }
              }}
              style={{ width: '12px', height: '12px', cursor: 'pointer', margin: 0 }}
            />
            <span>Compare</span>
          </label>
          {/* NEW CODE END */}
        </div>

        {/* Price and buy button footer */}
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between', 
          marginTop: 'auto',
          paddingTop: '10px'
        }}>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block' }}>Price</span>
            <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--secondary)' }}>
              ${product.price.toFixed(2)}
            </span>
          </div>

          <button 
            onClick={() => addToCart(product, 1)}
            disabled={isOutOfStock}
            className={isOutOfStock ? 'btn-secondary' : 'btn-primary'}
            style={{ 
              padding: '10px 14px', 
              borderRadius: 'var(--border-radius-md)', 
              fontSize: '0.85rem',
              boxShadow: isOutOfStock ? 'none' : 'var(--shadow-glow)',
              cursor: isOutOfStock ? 'not-allowed' : 'pointer',
              opacity: isOutOfStock ? 0.6 : 1,
              borderColor: isOutOfStock ? 'var(--border-glass)' : 'transparent',
              background: isOutOfStock ? 'rgba(255,255,255,0.03)' : undefined
            }}
          >
            {isOutOfStock ? (
              'Sold Out'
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
