import React from 'react';
import ProductCard from './ProductCard';
import { Sparkles, ArrowRight } from 'lucide-react';

const RecommendationCarousel = ({ title, products, setPage, loading }) => {
  if (loading) {
    return (
      <div style={{ margin: '40px 0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
          <Sparkles size={20} color="var(--primary)" />
          <div style={{ width: '180px', height: '24px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px' }} className="glow-loop"></div>
        </div>
        <div style={{ display: 'flex', gap: '20px', overflowX: 'hidden' }}>
          {[1, 2, 3, 4].map(n => (
            <div key={n} style={{
              minWidth: '250px',
              height: '320px',
              background: 'var(--bg-glass)',
              border: '1px solid var(--border-glass)',
              borderRadius: 'var(--border-radius-lg)'
            }} className="glow-loop"></div>
          ))}
        </div>
      </div>
    );
  }

  if (!products || products.length === 0) {
    return null; // Don't show anything if no recommendations are found
  }

  return (
    <div style={{ margin: '48px 0' }}>
      {/* Title */}
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between',
        marginBottom: '20px',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
        paddingBottom: '12px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            background: 'rgba(124, 77, 255, 0.15)',
            border: '1px solid var(--primary)',
            padding: '6px',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: 'var(--shadow-glow)'
          }}>
            <Sparkles size={18} color="var(--primary)" />
          </div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: '700' }}>{title}</h2>
        </div>
        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
          Swipe for more <ArrowRight size={14} />
        </span>
      </div>

      {/* Horizontal Sliding Grid Container */}
      <div style={{ 
        display: 'flex', 
        gap: '20px', 
        overflowX: 'auto', 
        paddingBottom: '16px',
        paddingTop: '4px',
        scrollbarWidth: 'thin',
        scrollbarColor: 'var(--primary) var(--bg-primary)'
      }}>
        {products.map((product) => (
          <div 
            key={product._id} 
            style={{ 
              minWidth: '260px', 
              width: '260px',
              flexShrink: 0
            }}
          >
            <ProductCard product={product} setPage={setPage} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecommendationCarousel;
