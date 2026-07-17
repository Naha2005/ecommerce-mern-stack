import React, { useContext } from 'react';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { Trash2, ArrowLeft, ArrowRight, ShoppingBag } from 'lucide-react';

const Cart = ({ setPage }) => {
  const { user } = useContext(AuthContext);
  const {
    cartItems,
    removeFromCart,
    updateQty,
    itemsPrice,
    shippingPrice,
    taxPrice,
    totalPrice
  } = useContext(CartContext);

  const handleCheckoutRedirect = () => {
    if (user) {
      setPage('checkout');
    } else {
      setPage('login');
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="animate-fade-in" style={{ padding: '40px 24px 80px', maxWidth: '800px', margin: '0 auto', textAlign: 'center' }}>
        <div className="glass-panel" style={{ padding: '60px 40px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' }}>
          <div style={{
            background: 'rgba(124, 77, 255, 0.1)',
            width: '80px',
            height: '80px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '1px solid rgba(124, 77, 255, 0.2)',
            color: 'var(--primary)',
            boxShadow: 'var(--shadow-glow)'
          }}>
            <ShoppingBag size={36} />
          </div>
          <h2>Your Cart is Empty</h2>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '400px', margin: '0 auto', fontSize: '0.95rem', lineHeight: 1.5 }}>
            It looks like you haven't added any products to your cart yet. Explore our glowing tech collection to get started.
          </p>
          <button onClick={() => setPage('home')} className="btn-primary" style={{ marginTop: '10px' }}>
            <ArrowLeft size={16} /> Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in" style={{ padding: '0 24px 60px', maxWidth: '1200px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '24px' }}>Your Shopping Cart</h1>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '30px',
        alignItems: 'start'
      }}>
        
        {/* Left Side: Cart Items List */}
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {cartItems.map((item) => (
            <div key={item.product} style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '16px',
              paddingBottom: '20px',
              borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
              flexWrap: 'wrap'
            }}>
              {/* Product Info */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flex: '1 1 250px' }}>
                <img 
                  src={item.imageUrl} 
                  alt={item.name} 
                  style={{ width: '70px', height: '70px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--border-glass)' }} 
                />
                <div>
                  <h3 
                    onClick={() => setPage('product', item.product)}
                    style={{ fontSize: '0.95rem', fontWeight: 600, cursor: 'pointer', lineHeight: 1.4 }}
                  >
                    {item.name}
                  </h3>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Unit Price: ${item.price.toFixed(2)}</span>
                </div>
              </div>

              {/* Quantity Controls & Delete */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '20px', justifyContent: 'space-between', flexWrap: 'wrap', width: '220px' }}>
                <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.05)', borderRadius: 'var(--border-radius-sm)', border: '1px solid var(--border-glass)' }}>
                  <button 
                    onClick={() => updateQty(item.product, Math.max(1, item.qty - 1))}
                    style={{ background: 'none', border: 'none', color: 'white', padding: '6px 12px', cursor: 'pointer' }}
                  >
                    -
                  </button>
                  <span style={{ padding: '0 4px', minWidth: '20px', textAlign: 'center', fontSize: '0.9rem', fontWeight: 'bold' }}>{item.qty}</span>
                  <button 
                    onClick={() => updateQty(item.product, Math.min(item.countInStock, item.qty + 1))}
                    style={{ background: 'none', border: 'none', color: 'white', padding: '6px 12px', cursor: 'pointer' }}
                  >
                    +
                  </button>
                </div>

                <span style={{ fontSize: '1rem', fontWeight: 'bold', color: 'var(--secondary)' }}>
                  ${(item.price * item.qty).toFixed(2)}
                </span>

                <button 
                  onClick={() => removeFromCart(item.product)}
                  className="btn-secondary" 
                  style={{ padding: '8px 10px', borderColor: 'var(--danger)', color: 'var(--danger)', display: 'flex', alignItems: 'center' }}
                  title="Remove from cart"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}

          <button onClick={() => setPage('home')} className="btn-secondary" style={{ alignSelf: 'flex-start', border: 'none', padding: '10px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ArrowLeft size={16} /> Continue Shopping
          </button>
        </div>

        {/* Right Side: Order Summary Panel */}
        <div className="glass-panel" style={{ padding: '30px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '12px' }}>Order Summary</h2>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.95rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Items Subtotal</span>
              <span>${itemsPrice.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Shipping Rate</span>
              <span>{shippingPrice === 0 ? 'FREE' : `$${shippingPrice.toFixed(2)}`}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Estimated Tax (8%)</span>
              <span>${taxPrice.toFixed(2)}</span>
            </div>
            <div style={{
              display: 'flex', 
              justifyContent: 'space-between', 
              borderTop: '1px solid rgba(255,255,255,0.05)', 
              paddingTop: '12px',
              fontSize: '1.15rem',
              fontWeight: 800
            }}>
              <span>Total Price</span>
              <span style={{ color: 'var(--secondary)' }}>${totalPrice.toFixed(2)}</span>
            </div>
          </div>

          <button 
            onClick={handleCheckoutRedirect} 
            className="btn-primary" 
            style={{ width: '100%', padding: '14px', marginTop: '10px' }}
          >
            {user ? 'Proceed to Checkout' : 'Sign In to Checkout'} <ArrowRight size={16} />
          </button>
        </div>

      </div>
    </div>
  );
};

export default Cart;
