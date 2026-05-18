import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { Trash2, ShoppingCart, MapPin, CreditCard, ArrowRight, AlertCircle, CheckCircle } from 'lucide-react';

const Cart = () => {
  const { cartItems, updateQuantity, removeFromCart, clearCart, cartTotal } = useCart();
  const { user, token } = useAuth();
  const navigate = useNavigate();

  const [shippingAddress, setShippingAddress] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleCheckout = async (e) => {
    e.preventDefault();
    setError('');

    if (!user) {
      // Redirect to login, specifying where to return
      navigate('/login', { state: { from: { pathname: '/cart' } } });
      return;
    }

    if (!shippingAddress.trim()) {
      setError('Please provide a valid shipping address.');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('http://localhost:5000/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          cartItems,
          shippingAddress
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Checkout failed.');
      }

      setSuccess(true);
      clearCart();
      setTimeout(() => {
        navigate('/my-orders');
      }, 2500);
    } catch (err) {
      setError(err.message || 'An error occurred during checkout.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="main-layout text-center animate-fade-in" style={{ padding: '80px 0' }}>
        <div className="glass-panel" style={{ maxWdith: '500px', margin: '0 auto', padding: '40px', borderColor: 'var(--neon-emerald)' }}>
          <CheckCircle size={60} className="text-emerald" style={{ marginBottom: '20px' }} />
          <h2 style={{ marginBottom: '10px' }}>Order Placed Successfully!</h2>
          <p className="text-secondary" style={{ marginBottom: '20px' }}>Your payment is processed and stock is reserved. Redirecting to your order tracking page...</p>
          <div style={{ display: 'inline-block', width: '24px', height: '24px', border: '3px solid rgba(255,255,255,0.1)', borderTopColor: '#10b981', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
        </div>
        <style>{`
          @keyframes spin { to { transform: rotate(360deg); } }
        `}</style>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="main-layout text-center animate-fade-in" style={{ padding: '80px 0' }}>
        <div className="glass-panel" style={{ maxWidth: '500px', margin: '0 auto', padding: '40px' }}>
          <ShoppingCart size={50} className="text-muted" style={{ marginBottom: '20px' }} />
          <h2 style={{ marginBottom: '10px' }}>Your Cart is Empty</h2>
          <p className="text-muted" style={{ marginBottom: '24px' }}>Fill your cart with amazing futuristic gadgets from our catalog!</p>
          <Link to="/" className="btn btn-cyan">Explore Catalog</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="main-layout animate-fade-in">
      <h1 className="section-title mb-4">Your Shopping Cart</h1>

      {error && (
        <div className="alert-banner alert-error" style={{ marginBottom: '24px' }}>
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      <div className="cart-layout">
        {/* Left column: Items list */}
        <div className="cart-items-list">
          {cartItems.map((item) => (
            <div key={item.id} className="glass-panel cart-item">
              <img src={item.image_url} alt={item.name} className="cart-item-image" />
              
              <div className="cart-item-details">
                <span className="cart-item-category">{item.category}</span>
                <Link to={`/product/${item.id}`} className="cart-item-name">{item.name}</Link>
                <div className="cart-item-price">${item.price.toFixed(2)} each</div>
              </div>

              <div className="cart-item-actions">
                <div className="quantity-selector" style={{ marginBottom: 0 }}>
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity - 1, item.stock)}
                    className="qty-btn"
                    style={{ width: '30px', height: '30px', borderRadius: '6px', fontSize: '1rem' }}
                  >
                    -
                  </button>
                  <span className="qty-input" style={{ width: '30px', fontSize: '1rem' }}>{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity + 1, item.stock)}
                    className="qty-btn"
                    style={{ width: '30px', height: '30px', borderRadius: '6px', fontSize: '1rem' }}
                  >
                    +
                  </button>
                </div>

                <button onClick={() => removeFromCart(item.id)} className="delete-btn" title="Remove item">
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Right column: Checkout panel */}
        <div>
          <div className="glass-panel cart-summary">
            <h3 style={{ fontSize: '1.25rem', marginBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '12px' }}>Order Summary</h3>
            
            <div className="summary-row">
              <span>Items Total ({cartItems.reduce((acc, item) => acc + item.quantity, 0)})</span>
              <span>${cartTotal.toFixed(2)}</span>
            </div>
            <div className="summary-row">
              <span>Shipping</span>
              <span className="text-emerald" style={{ fontWeight: 600 }}>FREE</span>
            </div>
            
            <div className="summary-row summary-total">
              <span>Total Price</span>
              <span style={{ color: 'var(--neon-cyan)' }}>${cartTotal.toFixed(2)}</span>
            </div>

            {/* Checkout Form */}
            <form onSubmit={handleCheckout} style={{ marginTop: '24px' }}>
              <div className="input-group">
                <label className="input-label" style={{ fontSize: '0.75rem' }}>
                  <MapPin size={12} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                  Shipping Address
                </label>
                <textarea
                  required
                  placeholder="Enter full name, street address, city, state, and zip code..."
                  className="form-textarea"
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  style={{ minHeight: '80px', fontSize: '0.85rem' }}
                />
              </div>

              {!user && (
                <div className="glass-panel" style={{ padding: '12px', fontSize: '0.8rem', marginBottom: '16px', borderColor: 'rgba(155, 93, 229, 0.2)', background: 'rgba(155, 93, 229, 0.02)' }}>
                  <span style={{ color: 'var(--neon-purple)', fontWeight: 600 }}>Note:</span> You'll be prompted to Sign In to complete checkout.
                </div>
              )}

              <button type="submit" disabled={loading} className="btn btn-purple" style={{ width: '100%' }}>
                {loading ? 'Processing Order...' : (
                  <>
                    <CreditCard size={18} />
                    Place Order (${cartTotal.toFixed(2)})
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
