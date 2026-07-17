import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Lock, Mail, User, ShieldCheck } from 'lucide-react';

const Login = ({ setPage }) => {
  const { login, register } = useContext(AuthContext);

  const [isLoginTab, setIsLoginTab] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLoginTab) {
        await login(email, password);
      } else {
        if (!name.trim()) {
          setError('Name is required.');
          setLoading(false);
          return;
        }
        await register(name, email, password);
      }
      setPage('home');
    } catch (err) {
      setError(err.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (userEmail, userPassword) => {
    setError('');
    setLoading(true);
    try {
      await login(userEmail, userPassword);
      setPage('home');
    } catch (err) {
      setError(err.message || 'Quick login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in" style={{ padding: '40px 24px 80px', maxWidth: '450px', margin: '0 auto' }}>
      
      {/* Auth Panel */}
      <div className="glass-panel" style={{ padding: '36px' }}>
        
        {/* Navigation Tabs */}
        <div style={{ display: 'flex', borderBottom: '1px solid rgba(255,255,255,0.05)', marginBottom: '30px' }}>
          <button
            onClick={() => { setIsLoginTab(true); setError(''); }}
            style={{
              flex: 1,
              background: 'none',
              border: 'none',
              borderBottom: isLoginTab ? '2px solid var(--primary)' : '2px solid transparent',
              color: isLoginTab ? 'white' : 'var(--text-secondary)',
              fontWeight: 'bold',
              padding: '12px 0',
              cursor: 'pointer'
            }}
          >
            Sign In
          </button>
          <button
            onClick={() => { setIsLoginTab(false); setError(''); }}
            style={{
              flex: 1,
              background: 'none',
              border: 'none',
              borderBottom: !isLoginTab ? '2px solid var(--primary)' : '2px solid transparent',
              color: !isLoginTab ? 'white' : 'var(--text-secondary)',
              fontWeight: 'bold',
              padding: '12px 0',
              cursor: 'pointer'
            }}
          >
            Register
          </button>
        </div>

        {error && (
          <div className="badge badge-danger" style={{ display: 'block', padding: '10px', marginBottom: '20px', textAlign: 'center', fontSize: '0.85rem' }}>
            {error}
          </div>
        )}

        {/* Input Forms */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {!isLoginTab && (
            <div>
              <label>Full Name</label>
              <div style={{ position: 'relative' }}>
                <User size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
                <input 
                  type="text" 
                  placeholder="John Doe" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  style={{ paddingLeft: '48px' }}
                  required
                />
              </div>
            </div>
          )}

          <div>
            <label>Email Address</label>
            <div style={{ position: 'relative' }}>
              <Mail size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
              <input 
                type="email" 
                placeholder="yourname@domain.com" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                style={{ paddingLeft: '48px' }}
                required
              />
            </div>
          </div>

          <div>
            <label>Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
              <input 
                type="password" 
                placeholder="••••••••" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                style={{ paddingLeft: '48px' }}
                required
              />
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary" style={{ width: '100%', padding: '14px', marginTop: '10px' }}>
            {loading ? 'Authenticating...' : isLoginTab ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        {/* Quick Autofill Section for Testing */}
        {isLoginTab && (
          <div style={{
            borderTop: '1px solid rgba(255,255,255,0.05)',
            marginTop: '32px',
            paddingTop: '20px'
          }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', marginBottom: '12px' }}>
              Quick Test Accounts
            </span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button 
                onClick={() => handleQuickLogin('user@example.com', 'password123')}
                className="btn-secondary"
                style={{ justifyContent: 'flex-start', padding: '10px 14px', fontSize: '0.85rem' }}
              >
                <User size={14} color="var(--secondary)" />
                <span>Customer Account (John Doe)</span>
              </button>
              <button 
                onClick={() => handleQuickLogin('admin@example.com', 'password123')}
                className="btn-secondary"
                style={{ justifyContent: 'flex-start', padding: '10px 14px', fontSize: '0.85rem' }}
              >
                <ShieldCheck size={14} color="var(--accent)" />
                <span>Admin Account (Inventory & Orders)</span>
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default Login;
