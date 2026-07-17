import React, { useContext, useState, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import { ShoppingCart, User, LogOut, Settings, Sparkles, ShoppingBag, Heart, Sun, Moon } from 'lucide-react';
// NEW CODE START
import { WishlistContext } from '../context/WishlistContext';
// NEW CODE END

const Header = ({ setPage, searchKeyword, setSearchKeyword }) => {
  const { user, logout } = useContext(AuthContext);
  const { cartCount } = useContext(CartContext);
  // NEW CODE START
  const { wishlistItems } = useContext(WishlistContext);
  const wishlistCount = wishlistItems.length;

  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };
  // NEW CODE END

  const handleLogout = () => {
    logout();
    setPage('home');
  };

  return (
    <header className="glass-panel" style={{
      position: 'sticky',
      top: '16px',
      zIndex: 100,
      margin: '16px auto',
      width: '95%',
      maxWidth: '1200px',
      padding: '16px 24px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '20px'
    }}>
      {/* Brand Logo */}
      <div 
        onClick={() => { setPage('home'); setSearchKeyword(''); }}
        style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
      >
        <div style={{
          background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)',
          width: '36px',
          height: '36px',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: 'var(--shadow-glow)'
        }}>
          <ShoppingBag size={18} color="#05060f" />
        </div>
        <span style={{ fontSize: '1.25rem', fontWeight: '800', tracking: '-0.5px' }}>
          NEON<span style={{ color: 'var(--secondary)' }}>GRID</span>
        </span>
      </div>

      {/* Nav Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <button 
          onClick={() => setPage('home')}
          className="btn-secondary" 
          style={{ padding: '8px 16px', border: 'none', fontSize: '0.9rem' }}
        >
          Explore
        </button>

        {/* NEW CODE START */}
        {/* Theme Toggle Button */}
        <button 
          onClick={toggleTheme}
          className="btn-secondary"
          style={{ border: 'none', padding: '8px', display: 'flex', alignItems: 'center', background: 'transparent' }}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {theme === 'dark' ? <Sun size={20} color="var(--secondary)" /> : <Moon size={20} color="var(--primary)" />}
        </button>

        {/* Wishlist Icon with badge */}
        <div 
          onClick={() => setPage('wishlist')}
          style={{ position: 'relative', cursor: 'pointer', padding: '8px', display: 'flex', alignItems: 'center' }}
          title="Wishlist"
        >
          <Heart size={22} className="hover-glow" style={{ transition: 'var(--transition-smooth)', color: wishlistCount > 0 ? 'var(--accent)' : 'inherit', fill: wishlistCount > 0 ? 'var(--accent)' : 'none' }} />
          {wishlistCount > 0 && (
            <span style={{
              position: 'absolute',
              top: '-4px',
              right: '-4px',
              background: 'linear-gradient(135deg, var(--accent) 0%, #ff0055 100%)',
              color: 'white',
              fontSize: '0.7rem',
              fontWeight: 'bold',
              minWidth: '18px',
              height: '18px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '0 4px',
              boxShadow: '0 0 10px rgba(255, 0, 127, 0.4)'
            }}>
              {wishlistCount}
            </span>
          )}
        </div>
        {/* NEW CODE END */}

        {/* Cart Icon with badge */}
        <div 
          onClick={() => setPage('cart')}
          style={{ position: 'relative', cursor: 'pointer', padding: '8px', display: 'flex', alignItems: 'center' }}
        >
          <ShoppingCart size={22} className="hover-glow" style={{ transition: 'var(--transition-smooth)' }} />
          {cartCount > 0 && (
            <span style={{
              position: 'absolute',
              top: '-4px',
              right: '-4px',
              background: 'linear-gradient(135deg, var(--accent) 0%, #ff0055 100%)',
              color: 'white',
              fontSize: '0.7rem',
              fontWeight: 'bold',
              minWidth: '18px',
              height: '18px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '0 4px',
              boxShadow: '0 0 10px rgba(255, 0, 127, 0.4)'
            }}>
              {cartCount}
            </span>
          )}
        </div>

        {/* User / Authentication Options */}
        {user ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {/* NEW CODE START */}
            {user.isAdmin ? (
              <button 
                onClick={() => setPage('dashboard/admin')}
                className="badge badge-cyan" 
                style={{ 
                  cursor: 'pointer',
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '4px',
                  padding: '6px 12px',
                  border: '1px solid var(--secondary)'
                }}
              >
                <Settings size={12} />
                Admin Dashboard
              </button>
            ) : (
              <button 
                onClick={() => setPage('dashboard/customer')}
                className="badge badge-primary" 
                style={{ 
                  cursor: 'pointer',
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '4px',
                  padding: '6px 12px',
                  border: '1px solid var(--primary)'
                }}
              >
                <User size={12} />
                Dashboard
              </button>
            )}
            {/* NEW CODE END */}
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              <User size={16} color="var(--secondary)" />
              <span>{user.name.split(' ')[0]}</span>
            </div>

            <button 
              onClick={handleLogout}
              className="btn-secondary" 
              style={{ padding: '8px 12px', borderColor: 'var(--danger)', color: 'var(--danger)', display: 'flex', alignItems: 'center', gap: '4px' }}
              title="Logout"
            >
              <LogOut size={16} />
            </button>
          </div>
        ) : (
          <button 
            onClick={() => setPage('login')}
            className="btn-primary" 
            style={{ padding: '8px 16px', fontSize: '0.9rem' }}
          >
            Sign In
          </button>
        )}
      </div>
    </header>
  );
};

export default Header;
