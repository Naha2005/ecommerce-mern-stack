import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import ProductCard from '../components/ProductCard';
import RecommendationCarousel from '../components/RecommendationCarousel';
import Autocomplete from '../components/Autocomplete';
import { SlidersHorizontal, Eye } from 'lucide-react';

const Home = ({ setPage }) => {
  const { user, API_URL } = useContext(AuthContext);
  const [products, setProducts] = useState([]);
  const [personalizedRecs, setPersonalizedRecs] = useState([]);
  const [trendingProducts, setTrendingProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingRecs, setLoadingRecs] = useState(false);
  const [loadingTrending, setLoadingTrending] = useState(false);

  // Filter States
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [priceRange, setPriceRange] = useState(400); // Max default price
  const [showFilters, setShowFilters] = useState(false);

  // Fetch standard product catalog matching filters
  const fetchProducts = async () => {
    setLoading(true);
    try {
      let query = `?keyword=${search}&minPrice=0&maxPrice=${priceRange}`;
      if (category) {
        query += `&category=${category}`;
      }
      const response = await fetch(`${API_URL}/products${query}`);
      const data = await response.json();
      if (response.ok) {
        setProducts(data);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch personalized suggestions
  const fetchPersonalizedRecommendations = async () => {
    setLoadingRecs(true);
    try {
      const headers = {};
      if (user && user.token) {
        headers['Authorization'] = `Bearer ${user.token}`;
      }
      const response = await fetch(`${API_URL}/products/recommendations/personalized`, {
        headers,
      });
      const data = await response.json();
      if (response.ok) {
        setPersonalizedRecs(data);
      }
    } catch (error) {
      console.error('Error loading recommendations:', error);
    } finally {
      setLoadingRecs(false);
    }
  };

  // Fetch trending products
  const fetchTrendingProducts = async () => {
    setLoadingTrending(true);
    try {
      const response = await fetch(`${API_URL}/analytics/trending`);
      const data = await response.json();
      if (response.ok) {
        setTrendingProducts(data);
      }
    } catch (error) {
      console.error('Error loading trending products:', error);
    } finally {
      setLoadingTrending(false);
    }
  };

  // Trigger catalog fetch on filter adjustments
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchProducts();
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [search, category, priceRange]);

  // Fetch recommendations on load/login change
  useEffect(() => {
    fetchPersonalizedRecommendations();
    fetchTrendingProducts();
  }, [user]);

  const categories = ['All', 'Audio', 'Wearables', 'Accessories', 'Office'];

  return (
    <div className="animate-fade-in" style={{ padding: '0 24px 60px', maxWidth: '1200px', margin: '0 auto' }}>
      
      {/* Hero Section */}
      <section className="glass-panel" style={{
        padding: '60px 40px',
        textAlign: 'center',
        margin: '20px 0 40px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '16px',
        background: 'linear-gradient(135deg, rgba(124, 77, 255, 0.08) 0%, rgba(0, 229, 255, 0.04) 100%)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Glow decoration */}
        <div style={{
          position: 'absolute',
          top: '-50%',
          left: '-10%',
          width: '300px',
          height: '300px',
          background: 'var(--primary)',
          filter: 'blur(150px)',
          opacity: 0.15,
          pointerEvents: 'none'
        }}></div>

        <span className="badge badge-primary glow-loop">Cyber Sale Now Active</span>
        <h1 style={{ fontSize: '3rem', fontWeight: '800', lineHeight: 1.1 }}>
          UPGRADE YOUR <span style={{
            background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>DESK SETUP</span>
        </h1>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '560px', fontSize: '1.05rem', lineHeight: 1.6 }}>
          Explore high-fidelity peripherals, smart wearable gears, and custom office essentials tuned for modern creators.
        </p>
      </section>

      {/* AI Personalized Recommendations Section */}
      <RecommendationCarousel 
        title={user ? `Recommended For You, ${user.name.split(' ')[0]}` : "Featured Product Lineups"} 
        products={personalizedRecs} 
        setPage={setPage}
        loading={loadingRecs}
      />

      {/* AI Trending Now Section */}
      <RecommendationCarousel 
        title="⚡ Trending Now" 
        products={trendingProducts} 
        setPage={setPage}
        loading={loadingTrending}
      />

      {/* Main Catalog Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '24px',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Explore Products</h2>
        <button 
          onClick={() => setShowFilters(!showFilters)}
          className="btn-secondary"
          style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 18px', fontSize: '0.9rem' }}
        >
          <SlidersHorizontal size={16} />
          Filters
        </button>
      </div>

      {/* Search & Filters Controls */}
      <div className="glass-panel" style={{
        padding: '24px',
        marginBottom: '32px',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
        display: showFilters || search ? 'flex' : 'none'
      }}>
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
          {/* Search Box with Autocomplete */}
          <div style={{ flex: '1 1 300px' }}>
            <Autocomplete 
              value={search}
              onChange={(val) => setSearch(val)}
              onSelectSuggestion={(suggestion) => setSearch(suggestion)}
              API_URL={API_URL}
            />
          </div>

          {/* Price Filter */}
          <div style={{ flex: '1 1 200px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Max Price</span>
              <span style={{ fontSize: '0.9rem', fontWeight: 'bold', color: 'var(--secondary)' }}>${priceRange}</span>
            </div>
            <input 
              type="range" 
              min="10" 
              max="400" 
              step="5"
              value={priceRange}
              onChange={(e) => setPriceRange(Number(e.target.value))}
              style={{ 
                accentColor: 'var(--primary)',
                height: '4px',
                background: 'rgba(255,255,255,0.1)',
                borderRadius: '2px',
                cursor: 'pointer'
              }}
            />
          </div>
        </div>
      </div>

      {/* Category Selection Pills */}
      <div style={{ 
        display: 'flex', 
        gap: '12px', 
        overflowX: 'auto', 
        marginBottom: '32px',
        paddingBottom: '8px'
      }}>
        {categories.map((cat) => {
          const isSelected = (cat === 'All' && category === '') || (category === cat);
          return (
            <button
              key={cat}
              onClick={() => setCategory(cat === 'All' ? '' : cat)}
              className={isSelected ? 'btn-primary' : 'btn-secondary'}
              style={{
                padding: '8px 18px',
                fontSize: '0.85rem',
                borderRadius: '50px',
                whiteSpace: 'nowrap'
              }}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Catalog Grid */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 0' }}>
          <div className="spinner"></div>
          <p style={{ color: 'var(--text-secondary)', marginTop: '12px' }}>Loading catalog...</p>
        </div>
      ) : products.length === 0 ? (
        <div className="glass-panel" style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-secondary)' }}>
          <p style={{ fontSize: '1.1rem', marginBottom: '8px' }}>No products found matching your criteria.</p>
          <button 
            onClick={() => { setSearch(''); setCategory(''); setPriceRange(400); }}
            className="btn-secondary" 
            style={{ fontSize: '0.85rem', padding: '8px 16px', marginTop: '10px' }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
          gap: '24px'
        }}>
          {products.map((product) => (
            <div key={product._id} className="animate-fade-in">
              <ProductCard product={product} setPage={setPage} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Home;
