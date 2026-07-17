import React, { useContext } from 'react';
import { WishlistContext } from '../context/WishlistContext';
import { CartContext } from '../context/CartContext';
import { Trash2, ShoppingCart, ShoppingBag, ArrowLeft } from 'lucide-react';

const Wishlist = ({ setPage }) => {
  const { wishlistItems, removeFromWishlist, loading } = useContext(WishlistContext);
  const { addToCart } = useContext(CartContext);

  // NEW CODE START
  return (
    <div className="animate-fade-in" style={{ padding: '0 24px 60px', maxWidth: '1200px', margin: '0 auto' }}>
      
      {/* Return Button */}
      <button 
        onClick={() => setPage('home')} 
        className="btn-secondary" 
        style={{ border: 'none', padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px' }}
      >
        <ArrowLeft size={16} /> Return to Explore
      </button>

      <h1 style={{ fontSize: '2.25rem', fontWeight: 800, marginBottom: '24px' }}>My Wishlist</h1>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 0' }}>
          <div className="spinner"></div>
          <p style={{ color: 'var(--text-secondary)', marginTop: '12px' }}>Retrieving your favorites...</p>
        </div>
      ) : wishlistItems.length === 0 ? (
        <div className="glass-panel" style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-secondary)' }}>
          <ShoppingBag size={48} style={{ color: 'var(--primary)', marginBottom: '16px', opacity: 0.8 }} />
          <p style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: '8px' }}>Your wishlist is currently empty.</p>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '20px' }}>Explore the catalog and save products you like for later.</p>
          <button 
            onClick={() => setPage('home')} 
            className="btn-primary" 
            style={{ fontSize: '0.9rem', padding: '10px 20px' }}
          >
            Start Exploring
          </button>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '24px'
        }}>
          {wishlistItems.map((item) => {
            const isOutOfStock = item.countInStock <= 0;
            return (
              <div 
                key={item._id} 
                className="glass-card" 
                style={{ 
                  display: 'flex', 
                  flexDirection: 'column', 
                  height: '100%', 
                  position: 'relative' 
                }}
              >
                {/* Image */}
                <div 
                  onClick={() => setPage('product', item._id)}
                  style={{ 
                    position: 'relative', 
                    width: '100%', 
                    paddingBottom: '80%', 
                    overflow: 'hidden', 
                    cursor: 'pointer',
                    background: 'rgba(255,255,255,0.02)'
                  }}
                >
                  <img 
                    src={item.imageUrl} 
                    alt={item.name} 
                    style={{ 
                      position: 'absolute', 
                      top: 0, 
                      left: 0, 
                      width: '100%', 
                      height: '100%', 
                      objectFit: 'cover',
                      transition: 'transform 0.5s ease'
                    }}
                    onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                    onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
                  />
                  
                  {/* Category Badge */}
                  <span style={{
                    position: 'absolute',
                    top: '12px',
                    left: '12px',
                    background: 'rgba(10, 11, 22, 0.75)',
                    backdropFilter: 'blur(4px)',
                    border: '1px solid var(--border-glass)',
                    padding: '4px 8px',
                    borderRadius: '4px',
                    fontSize: '0.7rem',
                    fontWeight: 600
                  }}>
                    {item.category}
                  </span>
                </div>

                {/* Info */}
                <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', flexGrow: 1, gap: '10px' }}>
                  <h3 
                    onClick={() => setPage('product', item._id)}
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
                      WebkitBoxOrient: 'vertical'
                    }}
                  >
                    {item.name}
                  </h3>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Brand:</span>
                    <span style={{ fontSize: '0.85rem', fontWeight: 500 }}>{item.brand}</span>
                  </div>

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
                        ${item.price.toFixed(2)}
                      </span>
                    </div>

                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button 
                        onClick={() => removeFromWishlist(item._id)}
                        className="btn-secondary"
                        style={{ 
                          padding: '10px', 
                          borderRadius: 'var(--border-radius-md)', 
                          borderColor: 'rgba(255, 23, 68, 0.4)',
                          color: 'var(--danger)',
                        }}
                        title="Remove from Wishlist"
                      >
                        <Trash2 size={16} />
                      </button>

                      <button 
                        onClick={() => addToCart(item, 1)}
                        disabled={isOutOfStock}
                        className={isOutOfStock ? 'btn-secondary' : 'btn-primary'}
                        style={{ 
                          padding: '10px 14px', 
                          borderRadius: 'var(--border-radius-md)', 
                          fontSize: '0.85rem',
                          opacity: isOutOfStock ? 0.6 : 1,
                          cursor: isOutOfStock ? 'not-allowed' : 'pointer'
                        }}
                      >
                        {isOutOfStock ? 'Sold Out' : <ShoppingCart size={15} />}
                      </button>
                    </div>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}
    </div>
  );
  // NEW CODE END
};

export default Wishlist;
