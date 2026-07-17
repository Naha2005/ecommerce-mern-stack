import React, { useContext } from 'react';
import { CompareContext } from '../context/CompareContext';
import { CartContext } from '../context/CartContext';
import { Trash2, ShoppingCart, ArrowLeft, GitCompare } from 'lucide-react';

const ProductCompare = ({ setPage }) => {
  const { compareItems, removeFromCompare, clearCompare } = useContext(CompareContext);
  const { addToCart } = useContext(CartContext);

  // NEW CODE START
  return (
    <div className="animate-fade-in" style={{ padding: '0 24px 60px', maxWidth: '1200px', margin: '0 auto' }}>
      
      {/* Back button */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <button 
          onClick={() => setPage('home')} 
          className="btn-secondary" 
          style={{ border: 'none', padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <ArrowLeft size={16} /> Return to Explore
        </button>

        {compareItems.length > 0 && (
          <button 
            onClick={clearCompare} 
            className="btn-secondary" 
            style={{ padding: '8px 16px', borderColor: 'var(--danger)', color: 'var(--danger)' }}
          >
            Clear Comparison List
          </button>
        )}
      </div>

      <h1 style={{ fontSize: '2.25rem', fontWeight: 800, marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <GitCompare size={28} color="var(--secondary)" /> Product Spec Matrix
      </h1>

      {compareItems.length === 0 ? (
        <div className="glass-panel" style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-secondary)' }}>
          <GitCompare size={48} style={{ color: 'var(--primary)', marginBottom: '16px', opacity: 0.8 }} />
          <p style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: '8px' }}>Your comparison matrix is empty.</p>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '20px' }}>Select up to 4 items from the store grid to compare specifications.</p>
          <button 
            onClick={() => setPage('home')} 
            className="btn-primary" 
            style={{ fontSize: '0.9rem', padding: '10px 20px' }}
          >
            Explore Catalog
          </button>
        </div>
      ) : (
        <div 
          className="glass-panel" 
          style={{ 
            padding: '24px', 
            overflowX: 'auto',
            background: 'rgba(10, 11, 22, 0.4)'
          }}
        >
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '600px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-glass)' }}>
                <th style={{ padding: '16px', color: 'var(--text-secondary)', width: '20%', fontSize: '0.9rem', textTransform: 'uppercase' }}>Specs</th>
                {compareItems.map((item) => (
                  <th key={item._id} style={{ padding: '16px', width: `${80 / compareItems.length}%`, verticalAlign: 'top' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', position: 'relative' }}>
                      
                      {/* Delete cross */}
                      <button 
                        onClick={() => removeFromCompare(item._id)}
                        style={{
                          position: 'absolute',
                          top: '-8px',
                          right: '-8px',
                          background: 'rgba(255, 23, 68, 0.1)',
                          border: '1px solid rgba(255, 23, 68, 0.3)',
                          color: 'var(--danger)',
                          borderRadius: '50%',
                          width: '24px',
                          height: '24px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                          fontSize: '0.75rem'
                        }}
                        title="Remove product"
                      >
                        ✕
                      </button>

                      {/* Image */}
                      <img 
                        src={item.imageUrl} 
                        alt={item.name} 
                        style={{ width: '100%', height: '140px', objectFit: 'cover', borderRadius: 'var(--border-radius-md)' }} 
                      />

                      {/* Name */}
                      <div 
                        onClick={() => setPage('product', item._id)}
                        style={{ fontWeight: 700, fontSize: '1rem', cursor: 'pointer', minHeight: '44px', lineHeight: '1.4' }}
                      >
                        {item.name}
                      </div>

                      {/* Add to Cart */}
                      <button 
                        onClick={() => addToCart(item, 1)}
                        disabled={item.countInStock <= 0}
                        className={item.countInStock <= 0 ? 'btn-secondary' : 'btn-primary'}
                        style={{ 
                          width: '100%', 
                          padding: '8px 12px', 
                          fontSize: '0.8rem',
                          opacity: item.countInStock <= 0 ? 0.6 : 1,
                          cursor: item.countInStock <= 0 ? 'not-allowed' : 'pointer'
                        }}
                      >
                        <ShoppingCart size={14} /> Add to Cart
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {/* Price row */}
              <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                <td style={{ padding: '16px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>Price</td>
                {compareItems.map((item) => (
                  <td key={item._id} style={{ padding: '16px', fontSize: '1.2rem', fontWeight: 800, color: 'var(--secondary)' }}>
                    ${item.price.toFixed(2)}
                  </td>
                ))}
              </tr>

              {/* Brand row */}
              <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                <td style={{ padding: '16px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>Brand</td>
                {compareItems.map((item) => (
                  <td key={item._id} style={{ padding: '16px', color: 'var(--text-primary)' }}>
                    {item.brand}
                  </td>
                ))}
              </tr>

              {/* Category row */}
              <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                <td style={{ padding: '16px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>Category</td>
                {compareItems.map((item) => (
                  <td key={item._id} style={{ padding: '16px' }}>
                    <span className="badge badge-primary">{item.category}</span>
                  </td>
                ))}
              </tr>

              {/* Rating row */}
              <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                <td style={{ padding: '16px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>Rating</td>
                {compareItems.map((item) => (
                  <td key={item._id} style={{ padding: '16px' }}>
                    <span style={{ fontWeight: 'bold', color: '#ffb300' }}>★ {item.rating || 0}</span> ({item.numReviews || 0} Reviews)
                  </td>
                ))}
              </tr>

              {/* Availability row */}
              <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                <td style={{ padding: '16px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>Availability</td>
                {compareItems.map((item) => {
                  const isOutOfStock = item.countInStock <= 0;
                  return (
                    <td key={item._id} style={{ padding: '16px' }}>
                      <span className={isOutOfStock ? 'badge badge-danger' : 'badge badge-success'}>
                        {isOutOfStock ? 'Out of Stock' : `${item.countInStock} Left`}
                      </span>
                    </td>
                  );
                })}
              </tr>

              {/* Description row */}
              <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                <td style={{ padding: '16px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>Specs Detail</td>
                {compareItems.map((item) => (
                  <td key={item._id} style={{ padding: '16px', fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.5', verticalAlign: 'top' }}>
                    {item.description}
                  </td>
                ))}
              </tr>

              {/* Tags row */}
              <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                <td style={{ padding: '16px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>Features</td>
                {compareItems.map((item) => (
                  <td key={item._id} style={{ padding: '16px', verticalAlign: 'top' }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {(item.tags || []).map((tag, idx) => (
                        <span 
                          key={idx} 
                          style={{ 
                            fontSize: '0.7rem', 
                            background: 'rgba(255,255,255,0.04)', 
                            border: '1px solid rgba(255,255,255,0.05)',
                            padding: '2px 6px',
                            borderRadius: '4px',
                            color: 'var(--text-secondary)'
                          }}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
  // NEW CODE END
};

export default ProductCompare;
