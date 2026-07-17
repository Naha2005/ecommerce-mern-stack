import React, { useState, useContext } from 'react';
import Header from './components/Header';
import Home from './pages/Home';
import ProductDetails from './pages/ProductDetails';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import AdminDashboard from './pages/AdminDashboard';
import Login from './pages/Login';
// NEW CODE START
import Wishlist from './pages/Wishlist';
import ProductCompare from './pages/ProductCompare';
import { CompareContext } from './context/CompareContext';
import CustomerDashboard from './pages/CustomerDashboard';
import AIChatbot from './components/AIChatbot';
// NEW CODE END

const App = () => {
  // NEW CODE START
  const { compareItems, clearCompare } = useContext(CompareContext);
  // NEW CODE END
  const [page, setPageState] = useState('home');
  const [activeProductId, setActiveProductId] = useState(null);
  const [searchKeyword, setSearchKeyword] = useState('');

  const setPage = (pageName, productId = null) => {
    setPageState(pageName);
    if (productId) {
      setActiveProductId(productId);
    }
  };

  const renderPage = () => {
    switch (page) {
      case 'home':
        return <Home setPage={setPage} />;
      case 'product':
        return <ProductDetails productId={activeProductId} setPage={setPage} />;
      case 'cart':
        return <Cart setPage={setPage} />;
      case 'checkout':
        return <Checkout setPage={setPage} />;
      case 'admin':
      // NEW CODE START
      case 'dashboard/admin':
        return <AdminDashboard setPage={setPage} />;
      case 'dashboard/customer':
        return <CustomerDashboard setPage={setPage} />;
      // NEW CODE END
      case 'login':
        return <Login setPage={setPage} />;
      // NEW CODE START
      case 'wishlist':
        return <Wishlist setPage={setPage} />;
      case 'compare':
        return <ProductCompare setPage={setPage} />;
      // NEW CODE END
      default:
        return <Home setPage={setPage} />;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      
      {/* Dynamic Header */}
      <Header 
        setPage={setPage} 
        searchKeyword={searchKeyword} 
        setSearchKeyword={setSearchKeyword} 
      />

      {/* Main Content Area */}
      <main style={{ flexGrow: 1, position: 'relative' }}>
        {renderPage()}
      </main>

      {/* Premium Footer */}
      <footer style={{
        marginTop: 'auto',
        background: 'rgba(5, 6, 15, 0.9)',
        borderTop: '1px solid var(--border-glass)',
        padding: '30px 24px',
        textAlign: 'center',
        fontSize: '0.85rem',
        color: 'var(--text-muted)'
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <p>© 2026 NEONGRID Inc. Built with MERN Stack + AI Recommendation Engine.</p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '15px' }}>
            <span style={{ cursor: 'pointer', transition: 'color 0.2s' }} onMouseOver={(e) => e.target.style.color='white'} onMouseOut={(e) => e.target.style.color=''}>Privacy Policy</span>
            <span>•</span>
            <span style={{ cursor: 'pointer', transition: 'color 0.2s' }} onMouseOver={(e) => e.target.style.color='white'} onMouseOut={(e) => e.target.style.color=''}>Terms of Service</span>
            <span>•</span>
            <span style={{ cursor: 'pointer', transition: 'color 0.2s' }} onMouseOver={(e) => e.target.style.color='white'} onMouseOut={(e) => e.target.style.color=''}>Support Help</span>
          </div>
        </div>
      </footer>

      {/* NEW CODE START */}
      {compareItems.length > 0 && page !== 'compare' && (
        <div style={{
          position: 'fixed',
          bottom: '24px',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '90%',
          maxWidth: '600px',
          background: 'rgba(17, 19, 42, 0.95)',
          backdropFilter: 'blur(12px)',
          border: '1px solid var(--primary)',
          borderRadius: 'var(--border-radius-lg)',
          boxShadow: 'var(--shadow-glow)',
          padding: '16px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          zIndex: 1000,
          gap: '16px',
          animation: 'fadeIn 0.3s ease'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 'bold' }}>
              Comparing {compareItems.length} product{compareItems.length > 1 ? 's' : ''}
            </span>
            <div style={{ display: 'flex', gap: '6px' }}>
              {compareItems.map(item => (
                <img 
                  key={item._id} 
                  src={item.imageUrl} 
                  alt={item.name} 
                  style={{ width: '28px', height: '28px', objectFit: 'cover', borderRadius: '4px', border: '1px solid var(--border-glass)' }} 
                />
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button 
              onClick={clearCompare} 
              className="btn-secondary" 
              style={{ padding: '8px 12px', fontSize: '0.8rem', border: 'none', color: 'var(--text-secondary)' }}
            >
              Clear
            </button>
            <button 
              onClick={() => setPage('compare')} 
              className="btn-primary" 
              style={{ padding: '8px 16px', fontSize: '0.85rem' }}
            >
              Compare Specs
            </button>
          </div>
        </div>
      )}
      {/* AI Conversational Assistant Widget */}
      <AIChatbot setPage={setPage} />
    </div>
  );
};

export default App;
