import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Package, ShieldAlert, Plus, Check, Loader2, ArrowLeft, Trash2, Edit2, ListOrdered, IndianRupee, User } from 'lucide-react';

const AdminDashboard = ({ setPage }) => {
  const { user, getAuthHeaders, API_URL } = useContext(AuthContext);

  const [activeTab, setActiveTab] = useState('inventory');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  // NEW CODE START
  const [users, setUsers] = useState([]);
  const [segmentSummary, setSegmentSummary] = useState({});

  // Edit/Create Product State
  const [editingProduct, setEditingProduct] = useState(null); // Null means not editing/creating
  const [isNewProduct, setIsNewProduct] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    description: '',
    imageUrl: '',
    brand: '',
    category: 'Audio',
    countInStock: '',
    tagsString: '',
  });

  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch Products
      const prodRes = await fetch(`${API_URL}/products`);
      const prodData = await prodRes.json();
      if (prodRes.ok) setProducts(prodData);

      // Fetch Orders
      const ordRes = await fetch(`${API_URL}/orders`, { headers: getAuthHeaders() });
      const ordData = await ordRes.json();
      if (ordRes.ok) setOrders(ordData);

      // NEW CODE START
      // Fetch Customer Segmentation Analytics
      const segRes = await fetch(`${API_URL}/analytics/customer-segmentation`, { headers: getAuthHeaders() });
      const segData = await segRes.json();
      if (segRes.ok) {
        setUsers(segData.users || []);
        setSegmentSummary(segData.summary || {});
      }

    } catch (error) {
      console.error('Error fetching admin dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && user.isAdmin) {
      fetchData();
    }
  }, [user]);

  // Authorization Shield Check
  if (!user || !user.isAdmin) {
    return (
      <div className="glass-panel" style={{ margin: '40px auto', maxWidth: '500px', padding: '40px', textAlign: 'center' }}>
        <ShieldAlert size={48} color="var(--danger)" style={{ marginBottom: '16px' }} />
        <h2>Access Denied</h2>
        <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>Admin privileges are required to view this dashboard.</p>
        <button onClick={() => setPage('home')} className="btn-primary" style={{ marginTop: '20px' }}>
          Return to Store
        </button>
      </div>
    );
  }

  const handleOpenCreate = () => {
    setIsNewProduct(true);
    setFormData({
      name: '',
      price: '',
      description: '',
      imageUrl: '',
      brand: '',
      category: 'Audio',
      countInStock: '',
      tagsString: '',
    });
    setFormError('');
    setEditingProduct({});
  };

  const handleOpenEdit = (product) => {
    setIsNewProduct(false);
    setFormData({
      name: product.name,
      price: product.price,
      description: product.description,
      imageUrl: product.imageUrl,
      brand: product.brand,
      category: product.category,
      countInStock: product.countInStock,
      tagsString: product.tags ? product.tags.join(', ') : '',
    });
    setFormError('');
    setEditingProduct(product);
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Are you sure you want to remove this product?')) return;
    try {
      const response = await fetch(`${API_URL}/products/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      if (response.ok) {
        setProducts(products.filter(p => p._id !== id));
        alert('Product deleted successfully');
      }
    } catch (error) {
      alert('Delete failed');
    }
  };

  const handleDeliverOrder = async (id) => {
    try {
      const response = await fetch(`${API_URL}/orders/${id}/deliver`, {
        method: 'PUT',
        headers: getAuthHeaders(),
      });
      if (response.ok) {
        // Refresh orders list
        const updatedOrders = orders.map(o => o._id === id ? { ...o, isDelivered: true, deliveredAt: new Date().toISOString() } : o);
        setOrders(updatedOrders);
        alert('Order marked as delivered');
      }
    } catch (error) {
      alert('Fulfillment failed');
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);

    const price = Number(formData.price);
    const countInStock = Number(formData.countInStock);
    const tags = formData.tagsString.split(',').map(t => t.trim()).filter(Boolean);

    if (isNaN(price) || price <= 0) {
      setFormError('Please enter a valid price.');
      setSubmitting(false);
      return;
    }
    if (isNaN(countInStock) || countInStock < 0) {
      setFormError('Please enter a valid stock level.');
      setSubmitting(false);
      return;
    }

    const payload = {
      name: formData.name,
      price,
      description: formData.description,
      imageUrl: formData.imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500',
      brand: formData.brand,
      category: formData.category,
      countInStock,
      tags,
    };

    try {
      let response;
      if (isNewProduct) {
        // POST to products API
        response = await fetch(`${API_URL}/products`, {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify(payload),
        });
      } else {
        // PUT to edit products API
        response = await fetch(`${API_URL}/products/${editingProduct._id}`, {
          method: 'PUT',
          headers: getAuthHeaders(),
          body: JSON.stringify(payload),
        });
      }

      const result = await response.json();

      if (response.ok) {
        setEditingProduct(null);
        fetchData();
        alert(isNewProduct ? 'Product created!' : 'Product updated!');
      } else {
        setFormError(result.message || 'Action failed.');
      }
    } catch (error) {
      setFormError('Network request failed.');
    } finally {
      setSubmitting(false);
    }
  };

  // Metrics aggregates
  const totalSales = orders.filter(o => o.isPaid).reduce((acc, o) => acc + o.totalPrice, 0);
  const totalItems = products.length;
  const outOfStockCount = products.filter(p => p.countInStock <= 0).length;

  return (
    <div className="animate-fade-in" style={{ padding: '0 24px 60px', maxWidth: '1200px', margin: '0 auto' }}>
      
      {/* Header Dashboard Banner */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>Admin Dashboard</h1>
        <button onClick={() => setPage('home')} className="btn-secondary" style={{ border: 'none', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ArrowLeft size={16} /> View Shop Front
        </button>
      </div>

      {/* NEW CODE START */}
      {/* 2 Professional Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '30px',
        marginBottom: '32px'
      }}>
        {/* Card 1: Total Users */}
        <div className="glass-panel" style={{ padding: '30px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ background: 'rgba(0, 229, 255, 0.1)', padding: '10px', borderRadius: 'var(--border-radius-md)', color: 'var(--secondary)' }}>
              <User size={24} />
            </div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Total Users</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.95rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '8px' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Target Audiences:</span>
              <strong style={{ color: 'white' }}>{users.length} Customers</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Top Segment:</span>
              <strong style={{ color: 'var(--secondary)' }}>
                {Object.keys(segmentSummary).reduce((a, b) => segmentSummary[a] > segmentSummary[b] ? a : b, 'General Explorer')}
              </strong>
            </div>
          </div>
          <button 
            onClick={() => setActiveTab('users')} 
            className="btn-primary" 
            style={{ width: '100%', marginTop: 'auto' }}
          >
            Segment Analysis
          </button>
        </div>

        {/* Card 2: Inventory Overview */}
        <div className="glass-panel" style={{ padding: '30px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ background: 'rgba(124, 77, 255, 0.1)', padding: '10px', borderRadius: 'var(--border-radius-md)', color: 'var(--primary)' }}>
              <Package size={24} />
            </div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Inventory Overview</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.95rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '8px' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Total Products:</span>
              <strong style={{ color: 'white' }}>{products.length}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Low Stock Alerts:</span>
              <strong style={{ color: 'var(--danger)' }}>{products.filter(p => p.countInStock <= 3).length}</strong>
            </div>
          </div>
          <button 
            onClick={() => setActiveTab('inventory')} 
            className="btn-secondary" 
            style={{ width: '100%', marginTop: 'auto' }}
          >
            Manage Inventory
          </button>
        </div>
      </div>
      {/* NEW CODE END */}

      {/* Analytics widgets row */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '20px',
        marginBottom: '32px'
      }}>
        <div className="glass-panel" style={{ padding: '20px', borderLeft: '4px solid var(--secondary)' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Gross Revenue</span>
          <h2 style={{ fontSize: '1.75rem', marginTop: '8px', color: 'var(--secondary)' }}>${totalSales.toFixed(2)}</h2>
        </div>
        <div className="glass-panel" style={{ padding: '20px', borderLeft: '4px solid var(--primary)' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Total Catalog</span>
          <h2 style={{ fontSize: '1.75rem', marginTop: '8px' }}>{totalItems} Products</h2>
        </div>
        <div className="glass-panel" style={{ padding: '20px', borderLeft: '4px solid var(--accent)' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Orders Count</span>
          <h2 style={{ fontSize: '1.75rem', marginTop: '8px' }}>{orders.length} Placed</h2>
        </div>
        <div className="glass-panel" style={{ padding: '20px', borderLeft: '4px solid var(--danger)' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Out Of Stock</span>
          <h2 style={{ fontSize: '1.75rem', marginTop: '8px', color: 'var(--danger)' }}>{outOfStockCount} Alerts</h2>
        </div>
      </div>

      {/* Inventory & Orders tabs selector */}
      <div style={{ display: 'flex', borderBottom: '1px solid rgba(255,255,255,0.05)', marginBottom: '24px', gap: '20px', flexWrap: 'wrap' }}>
        <button
          onClick={() => { setActiveTab('inventory'); setEditingProduct(null); }}
          style={{
            background: 'none',
            border: 'none',
            borderBottom: activeTab === 'inventory' ? '2px solid var(--primary)' : '2px solid transparent',
            color: activeTab === 'inventory' ? 'white' : 'var(--text-secondary)',
            fontWeight: 'bold',
            padding: '12px 16px',
            cursor: 'pointer',
            transition: 'var(--transition-smooth)'
          }}
        >
          Product Catalog ({products.length})
        </button>
        <button
          onClick={() => { setActiveTab('orders'); setEditingProduct(null); }}
          style={{
            background: 'none',
            border: 'none',
            borderBottom: activeTab === 'orders' ? '2px solid var(--primary)' : '2px solid transparent',
            color: activeTab === 'orders' ? 'white' : 'var(--text-secondary)',
            fontWeight: 'bold',
            padding: '12px 16px',
            cursor: 'pointer',
            transition: 'var(--transition-smooth)'
          }}
        >
          Customer Orders ({orders.length})
        </button>
        {/* NEW CODE START */}
        <button
          onClick={() => { setActiveTab('users'); setEditingProduct(null); }}
          style={{
            background: 'none',
            border: 'none',
            borderBottom: activeTab === 'users' ? '2px solid var(--primary)' : '2px solid transparent',
            color: activeTab === 'users' ? 'white' : 'var(--text-secondary)',
            fontWeight: 'bold',
            padding: '12px 16px',
            cursor: 'pointer',
            transition: 'var(--transition-smooth)'
          }}
        >
          AI Customer Segments ({users.length})
        </button>
        {/* NEW CODE END */}
      </div>

      {/* Main dashboard content logic */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 0' }}>
          <div className="spinner"></div>
          <p style={{ color: 'var(--text-secondary)' }}>Loading dashboard...</p>
        </div>
      ) : editingProduct ? (
        /* Edit or create product form view */
        <div className="glass-panel" style={{ padding: '32px', maxWidth: '700px', margin: '0 auto' }}>
          <h2 style={{ marginBottom: '24px' }}>{isNewProduct ? 'Add New Product' : 'Modify Product details'}</h2>
          
          {formError && (
            <div className="badge badge-danger" style={{ display: 'block', padding: '10px', marginBottom: '20px', textAlign: 'center' }}>
              {formError}
            </div>
          )}

          <form onSubmit={handleFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
              <div style={{ flex: 2, minWidth: '250px' }}>
                <label>Product Name</label>
                <input 
                  type="text" 
                  value={formData.name} 
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })} 
                  required 
                />
              </div>
              <div style={{ flex: 1, minWidth: '120px' }}>
                <label>Brand</label>
                <input 
                  type="text" 
                  value={formData.brand} 
                  onChange={(e) => setFormData({ ...formData, brand: e.target.value })} 
                  required 
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
              <div style={{ flex: 1 }}>
                <label>Category</label>
                <select 
                  value={formData.category} 
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                >
                  <option value="Audio">Audio</option>
                  <option value="Wearables">Wearables</option>
                  <option value="Accessories">Accessories</option>
                  <option value="Office">Office</option>
                </select>
              </div>
              <div style={{ flex: 1 }}>
                <label>Price ($)</label>
                <input 
                  type="number" 
                  step="0.01"
                  value={formData.price} 
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })} 
                  required 
                />
              </div>
              <div style={{ flex: 1 }}>
                <label>Stock Qty</label>
                <input 
                  type="number" 
                  value={formData.countInStock} 
                  onChange={(e) => setFormData({ ...formData, countInStock: e.target.value })} 
                  required 
                />
              </div>
            </div>

            <div>
              <label>Image URL</label>
              <input 
                type="text" 
                placeholder="https://images.unsplash.com/..." 
                value={formData.imageUrl} 
                onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })} 
              />
            </div>

            <div>
              <label>Description</label>
              <textarea 
                rows="4" 
                value={formData.description} 
                onChange={(e) => setFormData({ ...formData, description: e.target.value })} 
                required 
              />
            </div>

            <div>
              <label>Recommendation Tags (comma separated)</label>
              <input 
                type="text" 
                placeholder="wireless, audio, gaming, rgb" 
                value={formData.tagsString} 
                onChange={(e) => setFormData({ ...formData, tagsString: e.target.value })} 
              />
            </div>

            <div style={{ display: 'flex', gap: '16px', marginTop: '10px' }}>
              <button 
                type="submit" 
                disabled={submitting}
                className="btn-primary" 
                style={{ flex: 1 }}
              >
                {submitting ? 'Saving...' : 'Save Product'}
              </button>
              <button 
                type="button" 
                onClick={() => setEditingProduct(null)} 
                className="btn-secondary" 
                style={{ flex: 1 }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      ) : activeTab === 'inventory' ? (
        /* Product catalog list view */
        <div className="glass-panel" style={{ padding: '24px', overflowX: 'auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3 style={{ fontSize: '1.25rem' }}>Products Catalog</h3>
            <button onClick={handleOpenCreate} className="btn-primary" style={{ padding: '10px 18px', fontSize: '0.85rem' }}>
              <Plus size={16} /> Add Product
            </button>
          </div>

          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '600px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                <th style={{ padding: '12px' }}>Product</th>
                <th style={{ padding: '12px' }}>Category</th>
                <th style={{ padding: '12px' }}>Price</th>
                <th style={{ padding: '12px' }}>Stock</th>
                <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)', fontSize: '0.9rem' }}>
                  <td style={{ padding: '12px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <img src={p.imageUrl} alt="" style={{ width: '36px', height: '36px', borderRadius: '4px', objectFit: 'cover' }} />
                    <span style={{ fontWeight: 600 }}>{p.name}</span>
                  </td>
                  <td style={{ padding: '12px' }}>{p.category}</td>
                  <td style={{ padding: '12px', color: 'var(--secondary)' }}>${p.price.toFixed(2)}</td>
                  <td style={{ padding: '12px' }}>
                    <span className={p.countInStock <= 0 ? 'badge badge-danger' : 'badge badge-success'}>
                      {p.countInStock}
                    </span>
                  </td>
                  <td style={{ padding: '12px', textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                      <button onClick={() => handleOpenEdit(p)} className="btn-secondary" style={{ padding: '6px 10px', fontSize: '0.8rem' }}>
                        <Edit2 size={12} />
                      </button>
                      <button onClick={() => handleDeleteProduct(p._id)} className="btn-secondary" style={{ padding: '6px 10px', borderColor: 'var(--danger)', color: 'var(--danger)' }}>
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : activeTab === 'orders' ? (
        /* Orders list view */
        <div className="glass-panel" style={{ padding: '24px', overflowX: 'auto' }}>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '20px' }}>Customer Transactions</h3>
          
          {orders.length === 0 ? (
            <p style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>No customer orders placed yet.</p>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '750px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  <th style={{ padding: '12px' }}>Order ID</th>
                  <th style={{ padding: '12px' }}>Customer</th>
                  <th style={{ padding: '12px' }}>Date</th>
                  <th style={{ padding: '12px' }}>Total Price</th>
                  <th style={{ padding: '12px' }}>Payment Status</th>
                  <th style={{ padding: '12px' }}>Delivery Status</th>
                  <th style={{ padding: '12px', textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)', fontSize: '0.9rem' }}>
                    <td style={{ padding: '12px', fontFamily: 'monospace', color: 'var(--text-secondary)' }}>{o._id}</td>
                    <td style={{ padding: '12px' }}>{o.user ? o.user.name : 'Unknown User'}</td>
                    <td style={{ padding: '12px' }}>{new Date(o.createdAt).toLocaleDateString()}</td>
                    <td style={{ padding: '12px', color: 'var(--secondary)' }}>${o.totalPrice.toFixed(2)}</td>
                    <td style={{ padding: '12px' }}>
                      <span className={o.isPaid ? 'badge badge-success' : 'badge badge-danger'}>
                        {o.isPaid ? 'Paid' : 'Unpaid'}
                      </span>
                    </td>
                    <td style={{ padding: '12px' }}>
                      <span className={o.isDelivered ? 'badge badge-primary' : 'badge badge-cyan'}>
                        {o.isDelivered ? 'Delivered' : 'Pending'}
                      </span>
                    </td>
                    <td style={{ padding: '12px', textAlign: 'right' }}>
                      {!o.isDelivered && (
                        <button 
                          onClick={() => handleDeliverOrder(o._id)} 
                          className="btn-primary" 
                          style={{ padding: '6px 12px', fontSize: '0.75rem', boxShadow: 'none' }}
                        >
                          Ship Package
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      ) : (
        /* NEW CODE START */
        /* Customer Segments tab view */
        <div className="glass-panel" style={{ padding: '24px', overflowX: 'auto' }}>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '20px' }}>Customer Segmentation Analysis</h3>
          
          {/* Summary matrix of segments */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '12px',
            marginBottom: '24px'
          }}>
            {Object.keys(segmentSummary).map(key => (
              <div key={key} style={{
                background: 'rgba(255,255,255,0.02)',
                border: '1px solid var(--border-glass)',
                padding: '12px 16px',
                borderRadius: '8px',
                textAlign: 'center'
              }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase' }}>{key}</span>
                <span style={{ fontSize: '1.4rem', fontWeight: 'bold', color: 'var(--secondary)', marginTop: '4px', display: 'block' }}>
                  {segmentSummary[key]}
                </span>
              </div>
            ))}
          </div>

          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '700px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                <th style={{ padding: '12px' }}>Customer Name</th>
                <th style={{ padding: '12px' }}>Email</th>
                <th style={{ padding: '12px' }}>Orders</th>
                <th style={{ padding: '12px' }}>Total Spent</th>
                <th style={{ padding: '12px', textAlign: 'right' }}>AI Segment Badge</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)', fontSize: '0.9rem' }}>
                  <td style={{ padding: '12px', fontWeight: 600 }}>{u.name}</td>
                  <td style={{ padding: '12px' }}>{u.email}</td>
                  <td style={{ padding: '12px' }}>{u.ordersCount || 0}</td>
                  <td style={{ padding: '12px', color: 'var(--secondary)' }}>${(u.totalSpent || 0).toFixed(2)}</td>
                  <td style={{ padding: '12px', textAlign: 'right' }}>
                    <span className={`badge ${
                      u.segment === 'Premium Tech Adopter' ? 'badge-cyan' :
                      u.segment === 'Tech Gamer' ? 'badge-primary' :
                      u.segment === 'Smart Value Shopper' ? 'badge-success' :
                      'badge-primary'
                    }`} style={{ 
                      fontSize: '0.75rem',
                      borderColor: u.segment === 'General Explorer' ? 'var(--border-glass)' : undefined,
                      color: u.segment === 'General Explorer' ? 'var(--text-secondary)' : undefined,
                      background: u.segment === 'General Explorer' ? 'rgba(255,255,255,0.02)' : undefined
                    }}>
                      {u.segment}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        /* NEW CODE END */
      )}

    </div>
  );
};

export default AdminDashboard;
