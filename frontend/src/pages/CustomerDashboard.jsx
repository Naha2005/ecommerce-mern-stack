import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { WishlistContext } from '../context/WishlistContext';
import { ShoppingBag, Heart, User, Mail, Calendar, ArrowRight, Shield, Award } from 'lucide-react';

const CustomerDashboard = ({ setPage }) => {
  const { user, getAuthHeaders, API_URL } = useContext(AuthContext);
  const { wishlistItems } = useContext(WishlistContext);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // NEW CODE START
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await fetch(`${API_URL}/orders/myorders`, {
          headers: getAuthHeaders(),
        });
        const data = await response.json();
        if (response.ok) {
          setOrders(data);
        }
      } catch (error) {
        console.error('Error fetching user orders:', error);
      } finally {
        setLoading(false);
      }
    };
    if (user) {
      fetchOrders();
    }
  }, [user]);

  // Authorization Route Guard
  if (!user || user.isAdmin) {
    return (
      <div className="glass-panel" style={{ margin: '40px auto', maxWidth: '500px', padding: '40px', textAlign: 'center' }}>
        <Shield size={48} color="var(--danger)" style={{ marginBottom: '16px' }} />
        <h2>Access Denied</h2>
        <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>Customer account required to view this dashboard.</p>
        <button onClick={() => setPage('home')} className="btn-primary" style={{ marginTop: '20px' }}>
          Return to Store
        </button>
      </div>
    );
  }

  const recentOrder = orders[0] || null;
  const wishlistCount = wishlistItems.length;
  const recentWishlistItems = wishlistItems.slice(-3).reverse();

  return (
    <div className="animate-fade-in" style={{ padding: '0 24px 60px', maxWidth: '1200px', margin: '0 auto' }}>
      
      {/* Welcome Banner */}
      <section className="glass-panel" style={{
        padding: '30px 40px',
        margin: '20px 0 30px',
        background: 'linear-gradient(135deg, rgba(0, 229, 255, 0.08) 0%, rgba(124, 77, 255, 0.04) 100%)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '20px'
      }}>
        <div>
          <span className="badge badge-cyan" style={{ marginBottom: '8px', display: 'inline-block' }}>Customer Portal</span>
          <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>Welcome back, {user.name}!</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '6px' }}>Manage your purchases, keep track of order logistics, and view your saved gear.</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.03)', padding: '12px 20px', borderRadius: '50px', border: '1px solid var(--border-glass)' }}>
          <Award size={18} color="var(--secondary)" />
          <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Prime Grid Member</span>
        </div>
      </section>

      {/* Main Content Layout */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '30px',
        alignItems: 'start'
      }}>
        
        {/* Left Columns: Dashboard Action Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
          
          {/* Card 1: My Orders */}
          <div className="glass-panel" style={{ padding: '30px', display: 'flex', flexDirection: 'column', gap: '20px', height: '100%' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ background: 'rgba(0, 229, 255, 0.1)', padding: '10px', borderRadius: 'var(--border-radius-md)', color: 'var(--secondary)' }}>
                <ShoppingBag size={24} />
              </div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>My Orders</h2>
            </div>

            {loading ? (
              <div className="spinner" style={{ width: '24px', height: '24px', margin: '20px auto' }}></div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.95rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '8px' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Total Orders placed:</span>
                  <strong style={{ color: 'white' }}>{orders.length}</strong>
                </div>

                {recentOrder ? (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '8px' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>Recent Order ID:</span>
                      <span style={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>{recentOrder._id}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '8px' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>Order Date:</span>
                      <span>{new Date(recentOrder.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>Latest Status:</span>
                      <span className={recentOrder.isDelivered ? 'badge badge-success' : recentOrder.isPaid ? 'badge badge-cyan' : 'badge badge-danger'}>
                        {recentOrder.isDelivered ? 'Delivered' : recentOrder.isPaid ? 'Processing' : 'Unpaid'}
                      </span>
                    </div>
                  </>
                ) : (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>You have not placed any orders yet.</p>
                )}
              </div>
            )}

            <button 
              onClick={() => setPage('home')} // Or redirect to order history view if we implement it, otherwise return to shop
              className="btn-primary" 
              style={{ marginTop: '10px', width: '100%' }}
            >
              View Orders <ArrowRight size={16} />
            </button>
          </div>

          {/* Card 2: Wishlist */}
          <div className="glass-panel" style={{ padding: '30px', display: 'flex', flexDirection: 'column', gap: '20px', height: '100%' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ background: 'rgba(255, 23, 68, 0.1)', padding: '10px', borderRadius: 'var(--border-radius-md)', color: 'var(--accent)' }}>
                <Heart size={24} fill="var(--accent)" />
              </div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Wishlist</h2>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.95rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '8px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Saved Products Count:</span>
                <strong style={{ color: 'white' }}>{wishlistCount}</strong>
              </div>

              {wishlistCount > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Recently Saved:</span>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {recentWishlistItems.map((item) => (
                      <div key={item._id} style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                        <img src={item.imageUrl} alt="" style={{ width: '28px', height: '28px', objectFit: 'cover', borderRadius: '4px' }} />
                        <span style={{ flexGrow: 1, fontSize: '0.8rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.name}</span>
                        <span style={{ fontSize: '0.8rem', color: 'var(--secondary)', fontWeight: 'bold' }}>${item.price.toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No products saved to wishlist.</p>
              )}
            </div>

            <button 
              onClick={() => setPage('wishlist')} 
              className="btn-secondary" 
              style={{ marginTop: 'auto', width: '100%' }}
            >
              View Wishlist <ArrowRight size={16} />
            </button>
          </div>

        </div>

        {/* Right Column: Account Profile Shortcut Card */}
        <div className="glass-panel" style={{ padding: '30px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '12px' }}>
            <User size={18} color="var(--primary)" />
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Profile Shortcut</h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-glass)', width: '60px', height: '60px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifySelf: 'center', justifyContent: 'center' }}>
                <User size={30} color="var(--primary)" />
              </div>
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>{user.name}</h3>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Registered Customer</span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.85rem', borderTop: '1px solid rgba(255,255,255,0.03)', paddingTop: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Mail size={16} color="var(--text-muted)" />
                <div>
                  <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.7rem', textTransform: 'uppercase' }}>Email Address</span>
                  <span style={{ color: 'var(--text-secondary)' }}>{user.email}</span>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Calendar size={16} color="var(--text-muted)" />
                <div>
                  <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.7rem', textTransform: 'uppercase' }}>Account Created</span>
                  <span style={{ color: 'var(--text-secondary)' }}>{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}</span>
                </div>
              </div>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
  // NEW CODE END
};

export default CustomerDashboard;
