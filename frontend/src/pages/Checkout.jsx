import React, { useState, useContext } from 'react';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { CreditCard, ShieldCheck, ShoppingBag, CheckCircle, ArrowLeft, Loader2 } from 'lucide-react';

const Checkout = ({ setPage }) => {
  const { user, getAuthHeaders, API_URL } = useContext(AuthContext);
  const { cartItems, totalPrice, itemsPrice, shippingPrice, taxPrice, clearCart } = useContext(CartContext);

  // Form Fields
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('');

  // Payment Form Fields
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  // UI Flow States
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [orderReceipt, setOrderReceipt] = useState(null);

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    setError('');

    if (!address || !city || !postalCode || !country) {
      setError('Please complete the shipping address fields.');
      return;
    }

    if (!cardName || !cardNumber || !cardExpiry || !cardCvv) {
      setError('Please complete the payment details form.');
      return;
    }

    setProcessing(true);

    try {
      // 1. Create order in backend (unpaid)
      const orderData = {
        orderItems: cartItems,
        shippingAddress: { address, city, postalCode, country },
        paymentMethod: 'Stripe',
        itemsPrice,
        taxPrice,
        shippingPrice,
        totalPrice,
      };

      const orderResponse = await fetch(`${API_URL}/orders`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(orderData),
      });

      const orderResult = await orderResponse.json();

      if (!orderResponse.ok) {
        throw new Error(orderResult.message || 'Failed to place order');
      }

      // 2. Request Payment Intent
      const paymentResponse = await fetch(`${API_URL}/stripe/create-payment-intent`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ amount: totalPrice * 100 }), // In cents
      });

      const paymentResult = await paymentResponse.json();

      if (!paymentResponse.ok) {
        throw new Error(paymentResult.message || 'Payment intent creation failed');
      }

      // 3. Complete payment process
      // We simulate checking out (either stripe real or mock fallback)
      await new Promise((resolve) => setTimeout(resolve, 2000)); // Smooth processing delay

      const payResponse = await fetch(`${API_URL}/orders/${orderResult._id}/pay`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          id: paymentResult.clientSecret,
          status: 'succeeded',
        }),
      });

      const paidOrder = await payResponse.json();

      if (payResponse.ok) {
        setOrderReceipt(paidOrder);
        setSuccess(true);
        clearCart();
      } else {
        throw new Error(paidOrder.message || 'Failed to record payment confirmation');
      }

    } catch (err) {
      setError(err.message || 'An error occurred during checkout.');
    } finally {
      setProcessing(false);
    }
  };

  if (success && orderReceipt) {
    return (
      <div className="animate-fade-in" style={{ padding: '40px 24px 80px', maxWidth: '600px', margin: '0 auto', textAlign: 'center' }}>
        <div className="glass-panel" style={{ padding: '50px 40px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' }}>
          <div style={{
            background: 'rgba(0, 230, 118, 0.1)',
            border: '1px solid var(--success)',
            width: '80px',
            height: '80px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--success)',
            boxShadow: '0 0 20px rgba(0, 230, 118, 0.3)'
          }}>
            <CheckCircle size={40} />
          </div>
          <span className="badge badge-success">Order Confirmed</span>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Thank you for your order!</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.5 }}>
            Your transaction has been processed successfully. Your order ID is: <strong style={{ color: 'var(--secondary)' }}>{orderReceipt._id}</strong>
          </p>

          <div style={{
            width: '100%',
            background: 'rgba(255,255,255,0.02)',
            border: '1px solid var(--border-glass)',
            borderRadius: 'var(--border-radius-md)',
            padding: '20px',
            textAlign: 'left',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            fontSize: '0.9rem'
          }}>
            <div style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px', fontWeight: 'bold' }}>Shipment Details</div>
            <div>Name: {user.name}</div>
            <div>Address: {orderReceipt.shippingAddress.address}, {orderReceipt.shippingAddress.city}</div>
            <div>Postal Code: {orderReceipt.shippingAddress.postalCode}</div>
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '8px', display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', color: 'var(--secondary)' }}>
              <span>Total Paid</span>
              <span>${orderReceipt.totalPrice.toFixed(2)}</span>
            </div>
          </div>

          <button onClick={() => setPage('home')} className="btn-primary" style={{ width: '100%', padding: '14px', marginTop: '10px' }}>
            <ShoppingBag size={16} /> Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in" style={{ padding: '0 24px 60px', maxWidth: '1200px', margin: '0 auto' }}>
      
      <button 
        onClick={() => setPage('cart')} 
        className="btn-secondary" 
        style={{ border: 'none', padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px' }}
      >
        <ArrowLeft size={16} /> Return to Cart
      </button>

      <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '24px' }}>Checkout Order</h1>

      {error && (
        <div className="badge badge-danger" style={{ display: 'block', padding: '12px', margin: '0 0 24px 0', borderRadius: 'var(--border-radius-sm)', textAlign: 'center', fontSize: '0.9rem' }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmitOrder} style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '30px',
        alignItems: 'start'
      }}>
        
        {/* Left Side: Shipping & Payment Forms */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
          
          {/* Shipping Form */}
          <div className="glass-panel" style={{ padding: '30px' }}>
            <h3 style={{ marginBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '10px' }}>
              Shipping Destination
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label>Street Address</label>
                <input 
                  type="text" 
                  placeholder="123 Cyberpunk Blvd" 
                  value={address} 
                  onChange={(e) => setAddress(e.target.value)} 
                  required
                />
              </div>
              <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                <div style={{ flex: 1 }}>
                  <label>City</label>
                  <input 
                    type="text" 
                    placeholder="Neo City" 
                    value={city} 
                    onChange={(e) => setCity(e.target.value)} 
                    required
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <label>Postal Code</label>
                  <input 
                    type="text" 
                    placeholder="40001" 
                    value={postalCode} 
                    onChange={(e) => setPostalCode(e.target.value)} 
                    required
                  />
                </div>
              </div>
              <div>
                <label>Country</label>
                <input 
                  type="text" 
                  placeholder="United States" 
                  value={country} 
                  onChange={(e) => setCountry(e.target.value)} 
                  required
                />
              </div>
            </div>
          </div>

          {/* Payment Details Form */}
          <div className="glass-panel" style={{ padding: '30px' }}>
            <h3 style={{ 
              marginBottom: '20px', 
              borderBottom: '1px solid rgba(255,255,255,0.05)', 
              paddingBottom: '10px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <CreditCard size={18} color="var(--primary)" /> Payment Information
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label>Cardholder Name</label>
                <input 
                  type="text" 
                  placeholder="John Doe" 
                  value={cardName} 
                  onChange={(e) => setCardName(e.target.value)}
                  required 
                />
              </div>
              <div>
                <label>Credit Card Number</label>
                <input 
                  type="text" 
                  placeholder="•••• •••• •••• ••••" 
                  value={cardNumber} 
                  onChange={(e) => setCardNumber(e.target.value)}
                  maxLength={19}
                  required 
                />
              </div>
              <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                <div style={{ flex: 1 }}>
                  <label>Expiration Date</label>
                  <input 
                    type="text" 
                    placeholder="MM/YY" 
                    value={cardExpiry} 
                    onChange={(e) => setCardExpiry(e.target.value)}
                    maxLength={5}
                    required 
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <label>CVV Code</label>
                  <input 
                    type="password" 
                    placeholder="•••" 
                    value={cardCvv} 
                    onChange={(e) => setCardCvv(e.target.value)}
                    maxLength={3}
                    required 
                  />
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Right Side: Order Summary Panel */}
        <div className="glass-panel" style={{ padding: '30px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '12px' }}>Checkout Summary</h2>

          {/* Cart review */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '200px', overflowY: 'auto' }}>
            {cartItems.map((item) => (
              <div key={item.product} style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <img src={item.imageUrl} alt={item.name} style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px' }} />
                <div style={{ flexGrow: 1, fontSize: '0.85rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{item.qty}x ${item.price.toFixed(2)}</div>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.9rem', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '16px' }}>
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
            type="submit" 
            disabled={processing}
            className="btn-primary" 
            style={{ width: '100%', padding: '14px', marginTop: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
          >
            {processing ? (
              <>
                <Loader2 size={16} className="spinner" style={{ borderTopColor: 'white', width: '16px', height: '16px', margin: 0 }} />
                <span>Processing Payment...</span>
              </>
            ) : (
              <>
                <ShieldCheck size={18} />
                <span>Pay & Place Order (${totalPrice.toFixed(2)})</span>
              </>
            )}
          </button>
        </div>

      </form>
    </div>
  );
};

export default Checkout;
