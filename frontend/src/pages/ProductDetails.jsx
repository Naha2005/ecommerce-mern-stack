import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import RecommendationCarousel from '../components/RecommendationCarousel';
import { Star, ShoppingCart, ArrowLeft, Send, Check } from 'lucide-react';

const ProductDetails = ({ productId, setPage }) => {
  const { user, recordProductView, getAuthHeaders, API_URL } = useContext(AuthContext);
  const { addToCart } = useContext(CartContext);

  const [product, setProduct] = useState(null);
  const [similarProducts, setSimilarProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingSimilar, setLoadingSimilar] = useState(true);
  const [qty, setQty] = useState(1);

  // Review states
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState(false);

  const fetchProductDetails = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/products/${productId}`);
      const data = await response.json();
      if (response.ok) {
        setProduct(data);
        // Log view inside recommendation history if logged in
        recordProductView(data._id);
      }
    } catch (error) {
      console.error('Error loading product details:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSimilarProducts = async () => {
    setLoadingSimilar(true);
    try {
      const response = await fetch(`${API_URL}/products/${productId}/similar`);
      const data = await response.json();
      if (response.ok) {
        setSimilarProducts(data);
      }
    } catch (error) {
      console.error('Error loading similar products:', error);
    } finally {
      setLoadingSimilar(false);
    }
  };

  useEffect(() => {
    fetchProductDetails();
    fetchSimilarProducts();
    // Scroll to top when loading a new product
    window.scrollTo(0, 0);
    // Reset review states
    setComment('');
    setRating(5);
    setReviewSuccess(false);
    setReviewError('');
  }, [productId]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewError('');
    setReviewSuccess(false);

    if (!comment.trim()) {
      setReviewError('Review comment cannot be empty.');
      return;
    }

    try {
      const response = await fetch(`${API_URL}/products/${productId}/reviews`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ rating, comment }),
      });

      const data = await response.json();

      if (response.ok) {
        setReviewSuccess(true);
        setComment('');
        setRating(5);
        // Refresh product details to show new review
        fetchProductDetails();
      } else {
        setReviewError(data.message || 'Failed to submit review');
      }
    } catch (error) {
      setReviewError('Something went wrong. Please try again.');
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 0' }}>
        <div className="spinner"></div>
        <p style={{ color: 'var(--text-secondary)' }}>Loading details...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="glass-panel" style={{ margin: '40px auto', maxWidth: '600px', padding: '40px', textAlign: 'center' }}>
        <h2>Product Not Found</h2>
        <button onClick={() => setPage('home')} className="btn-primary" style={{ marginTop: '20px' }}>
          <ArrowLeft size={16} /> Back to Store
        </button>
      </div>
    );
  }

  const renderStars = (score) => {
    return Array.from({ length: 5 }, (_, i) => {
      const fillVal = i < Math.floor(score) ? 'var(--secondary)' : 'none';
      const colVal = i < Math.floor(score) ? 'var(--secondary)' : 'var(--text-muted)';
      return <Star key={i} size={16} fill={fillVal} color={colVal} />;
    });
  };

  const isOutOfStock = product.countInStock <= 0;

  return (
    <div className="animate-fade-in" style={{ padding: '0 24px 60px', maxWidth: '1200px', margin: '0 auto' }}>
      
      {/* Back Button */}
      <button 
        onClick={() => setPage('home')} 
        className="btn-secondary" 
        style={{ border: 'none', padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px' }}
      >
        <ArrowLeft size={16} /> Back to Store
      </button>

      {/* Main product display */}
      <div className="glass-panel" style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '40px',
        padding: '40px',
        marginBottom: '40px'
      }}>
        {/* Left column: product image */}
        <div style={{
          borderRadius: 'var(--border-radius-lg)',
          overflow: 'hidden',
          border: '1px solid var(--border-glass)',
          background: 'rgba(255,255,255,0.02)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          maxHeight: '450px'
        }}>
          <img 
            src={product.imageUrl} 
            alt={product.name} 
            style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
          />
        </div>

        {/* Right column: product details & checkout controls */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <span className="badge badge-primary" style={{ marginBottom: '8px', display: 'inline-block' }}>{product.category}</span>
            <h1 style={{ fontSize: '2.25rem', fontWeight: 800, lineHeight: 1.2, marginBottom: '8px' }}>{product.name}</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Brand: <strong style={{ color: 'var(--text-secondary)' }}>{product.brand}</strong></p>
          </div>

          {/* Rating overview */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', gap: '2px' }}>{renderStars(product.rating || 0)}</div>
            <span style={{ fontSize: '0.9rem', fontWeight: 'bold' }}>{(product.rating || 0).toFixed(1)}</span>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>({product.numReviews} user reviews)</span>
            
            {product.reviews && product.reviews.length > 0 && (
              <span className="badge badge-cyan" style={{ fontSize: '0.8rem', padding: '4px 10px' }}>
                🤖 AI Consensus: {Math.round(
                  (product.reviews.filter(r => r.sentiment === 'positive').length / 
                   Math.max(product.reviews.filter(r => r.sentiment).length, 1)) * 100
                )}% Positive
              </span>
            )}
          </div>

          {/* Price & stock */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'rgba(255, 255, 255, 0.03)',
            padding: '16px 20px',
            borderRadius: 'var(--border-radius-md)',
            border: '1px solid var(--border-glass)'
          }}>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block' }}>Unit Price</span>
              <span style={{ fontSize: '1.8rem', fontWeight: 850, color: 'var(--secondary)' }}>${product.price.toFixed(2)}</span>
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', textAlign: 'right' }}>Availability</span>
              <span className={isOutOfStock ? 'badge badge-danger' : 'badge badge-success'} style={{ display: 'inline-block', marginTop: '4px' }}>
                {isOutOfStock ? 'Sold Out' : `${product.countInStock} In Stock`}
              </span>
            </div>
          </div>

          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6, fontSize: '0.98rem' }}>{product.description}</p>

          {/* Tags */}
          {product.tags && product.tags.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {product.tags.map(tag => (
                <span key={tag} className="badge" style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--text-secondary)', border: '1px solid var(--border-glass)' }}>
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Cart Quantity Adjust & Add */}
          {!isOutOfStock && (
            <div style={{ display: 'flex', gap: '16px', marginTop: '10px', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.05)', borderRadius: 'var(--border-radius-md)', border: '1px solid var(--border-glass)' }}>
                <button 
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  style={{ background: 'none', border: 'none', color: 'white', padding: '12px 18px', cursor: 'pointer', fontSize: '1.1rem' }}
                >
                  -
                </button>
                <span style={{ padding: '0 8px', minWidth: '30px', textAlign: 'center', fontWeight: 'bold' }}>{qty}</span>
                <button 
                  onClick={() => setQty(Math.min(product.countInStock, qty + 1))}
                  style={{ background: 'none', border: 'none', color: 'white', padding: '12px 18px', cursor: 'pointer', fontSize: '1.1rem' }}
                >
                  +
                </button>
              </div>

              <button 
                onClick={() => { addToCart(product, qty); alert('Added to cart!'); }}
                className="btn-primary" 
                style={{ flexGrow: 1, padding: '12px 24px' }}
              >
                <ShoppingCart size={18} /> Add to Cart
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Review details and creation */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '45px', marginBottom: '40px' }}>
        
        {/* Left Column: Product Reviews */}
        <div className="glass-panel" style={{ padding: '32px' }}>
          <h3 style={{ marginBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '10px' }}>
            Customer Feedback ({product.reviews?.length || 0})
          </h3>
          
          {!product.reviews || product.reviews.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontStyle: 'italic', textAlign: 'center', padding: '20px 0' }}>
              No reviews yet. Be the first to share your thoughts!
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxHeight: '400px', overflowY: 'auto', paddingRight: '8px' }}>
              {product.reviews.map((rev) => (
                <div key={rev._id} style={{
                  padding: '16px',
                  borderRadius: 'var(--border-radius-md)',
                  background: 'rgba(255, 255, 255, 0.02)',
                  border: '1px solid var(--border-glass)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>{rev.name}</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      {rev.sentiment && (
                        <span className={`badge ${
                          rev.sentiment === 'positive' ? 'badge-success' : 
                          rev.sentiment === 'negative' ? 'badge-danger' : 
                          'badge-primary'
                        }`} style={{ fontSize: '0.65rem', padding: '2px 6px' }}>
                          {rev.sentiment.toUpperCase()}
                        </span>
                      )}
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{new Date(rev.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '2px' }}>{renderStars(rev.rating)}</div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.5 }}>{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Write a Review */}
        <div className="glass-panel" style={{ padding: '32px' }}>
          <h3 style={{ marginBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '10px' }}>
            Write a Review
          </h3>

          {user ? (
            <form onSubmit={handleReviewSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {reviewError && (
                <div className="badge badge-danger" style={{ padding: '10px', borderRadius: 'var(--border-radius-sm)', textAlign: 'center' }}>
                  {reviewError}
                </div>
              )}
              {reviewSuccess && (
                <div className="badge badge-success" style={{ padding: '10px', borderRadius: 'var(--border-radius-sm)', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                  <Check size={14} /> Review submitted successfully!
                </div>
              )}

              <div>
                <label>Rating</label>
                <select 
                  value={rating} 
                  onChange={(e) => setRating(Number(e.target.value))}
                  style={{ width: '100%', padding: '12px' }}
                >
                  <option value="5">5 - Excellent</option>
                  <option value="4">4 - Good</option>
                  <option value="3">3 - Average</option>
                  <option value="2">2 - Fair</option>
                  <option value="1">1 - Poor</option>
                </select>
              </div>

              <div>
                <label>Your Comment</label>
                <textarea 
                  rows="4" 
                  placeholder="Share details of your experience with this product..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                />
              </div>

              <button type="submit" className="btn-primary" style={{ padding: '12px' }}>
                <Send size={16} /> Submit Review
              </button>
            </form>
          ) : (
            <div style={{ textAlign: 'center', padding: '30px 10px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
              <p style={{ color: 'var(--text-secondary)' }}>You must be signed in to submit a product review.</p>
              <button onClick={() => setPage('login')} className="btn-secondary" style={{ fontSize: '0.85rem' }}>
                Sign In to Review
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Similar products carousel */}
      <RecommendationCarousel 
        title="Similar Products You Might Like" 
        products={similarProducts} 
        setPage={setPage}
        loading={loadingSimilar}
      />
    </div>
  );
};

export default ProductDetails;
