import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { ChevronLeft, ShoppingCart, ArrowLeft, ShieldCheck, Truck, RotateCcw } from 'lucide-react';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/products/${id}`);
        if (res.ok) {
          const data = await res.json();
          setProduct(data);
        }
      } catch (err) {
        console.error('Error fetching product details:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  if (loading) {
    return (
      <div className="main-layout text-center" style={{ padding: '100px 0' }}>
        <div style={{ display: 'inline-block', width: '40px', height: '40px', border: '3px solid rgba(255,255,255,0.1)', borderTopColor: '#00f2fe', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
        <p className="text-muted mt-4">Loading product specifications...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="main-layout text-center" style={{ padding: '80px 0' }}>
        <h2>Product Not Found</h2>
        <p className="text-muted mt-4">The item you are looking for does not exist or has been removed.</p>
        <Link to="/" className="btn btn-cyan mt-4">
          <ArrowLeft size={16} /> Back to Catalog
        </Link>
      </div>
    );
  }

  const handleQtyChange = (val) => {
    const newQty = qty + val;
    if (newQty >= 1 && newQty <= product.stock) {
      setQty(newQty);
    }
  };

  const handleAddToCart = () => {
    addToCart(product, qty);
    alert(`Added ${qty} x ${product.name} to your cart.`);
  };

  return (
    <div className="main-layout animate-fade-in">
      <div style={{ marginBottom: '24px' }}>
        <button onClick={() => navigate(-1)} className="btn btn-outline btn-sm flex align-center gap-8">
          <ChevronLeft size={16} /> Back
        </button>
      </div>

      <div className="product-detail-layout">
        {/* Left Side: Product Image Panel */}
        <div className="detail-image-panel glass-panel">
          <img src={product.image_url} alt={product.name} className="detail-image" />
        </div>

        {/* Right Side: Product Metadata & Actions */}
        <div className="detail-info-panel">
          <span className="detail-category">{product.category}</span>
          <h1 className="detail-title">{product.name}</h1>
          
          <div className={`detail-stock-badge ${product.stock > 0 ? 'stock-in' : 'stock-out'}`}>
            <span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', background: product.stock > 0 ? 'var(--neon-emerald)' : 'var(--neon-coral)' }}></span>
            {product.stock > 0 ? `In Stock (${product.stock} available)` : 'Out of Stock'}
          </div>

          <p className="detail-desc">{product.description}</p>

          <div className="detail-price">
            ${product.price.toFixed(2)}
          </div>

          {product.stock > 0 ? (
            <div>
              <div className="input-label" style={{ marginBottom: '10px' }}>Select Quantity</div>
              <div className="quantity-selector">
                <button 
                  onClick={() => handleQtyChange(-1)} 
                  disabled={qty <= 1}
                  className="qty-btn"
                >
                  -
                </button>
                <span className="qty-input">{qty}</span>
                <button 
                  onClick={() => handleQtyChange(1)} 
                  disabled={qty >= product.stock}
                  className="qty-btn"
                >
                  +
                </button>
              </div>

              <button onClick={handleAddToCart} className="btn btn-cyan" style={{ width: '100%', maxWidth: '300px', padding: '14px' }}>
                <ShoppingCart size={18} /> Add to Cart
              </button>
            </div>
          ) : (
            <button className="btn btn-outline" disabled style={{ width: '100%', maxWidth: '300px', cursor: 'not-allowed', opacity: 0.5 }}>
              Sold Out
            </button>
          )}

          {/* Premium Store Assurances */}
          <div style={{ marginTop: '40px', paddingTop: '24px', borderTop: '1px solid rgba(255,255,255,0.05)', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
            <div style={{ textAlign: 'center' }}>
              <ShieldCheck size={22} className="text-cyan" style={{ marginBottom: '8px' }} />
              <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#fff' }}>2-Year Warranty</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <Truck size={22} className="text-purple" style={{ marginBottom: '8px' }} />
              <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#fff' }}>Free Shipping</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <RotateCcw size={22} className="text-coral" style={{ marginBottom: '8px' }} />
              <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#fff' }}>30-Day Returns</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
