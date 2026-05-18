import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { Search, ShoppingCart, Info, Sparkles } from 'lucide-react';

const Catalog = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/products');
        if (res.ok) {
          const data = await res.json();
          setProducts(data);
        }
      } catch (err) {
        console.error('Error fetching products:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const categories = ['All', 'Electronics', 'Fashion', 'Home & Living'];

  // Filter products based on search and category
  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="main-layout animate-fade-in">
      {/* Hero Accent Banner */}
      <div className="glass-panel" style={{ padding: '40px', marginBottom: '40px', background: 'linear-gradient(135deg, rgba(0, 242, 254, 0.05) 0%, rgba(155, 93, 229, 0.05) 100%)', border: '1px solid rgba(0, 242, 254, 0.15)', textAlign: 'center' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '12px', fontFamily: 'var(--font-display)', fontWeight: 800 }}>
          <Sparkles size={28} className="text-cyan" style={{ marginRight: '10px', verticalAlign: 'middle', animation: 'pulse 2s infinite' }} />
          Discover Future Tech & Premium Wear
        </h1>
        <p className="text-secondary" style={{ maxWidth: '600px', margin: '0 auto', fontSize: '1rem', lineHeight: '1.6' }}>
          Explore an exceptional catalog of high-performance gadgets, sleek modern essentials, and custom aesthetic designs. Zero compromises. Complete transparency.
        </p>
      </div>

      <div className="catalog-header">
        <h2 className="section-title">Product Catalog</h2>
        
        {/* Search Bar */}
        <div style={{ position: 'relative', width: '100%', maxWidth: '360px' }}>
          <input
            type="text"
            placeholder="Search products..."
            className="form-input"
            style={{ paddingLeft: '44px' }}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <Search size={18} className="text-muted" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
        </div>
      </div>

      {/* Categories Bar */}
      <div className="filters-bar mb-4">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`filter-btn ${selectedCategory === cat ? 'active' : ''}`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center" style={{ padding: '60px 0' }}>
          <div style={{ display: 'inline-block', width: '40px', height: '40px', border: '3px solid rgba(255,255,255,0.1)', borderTopColor: '#00f2fe', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
          <p className="text-muted mt-4">Loading catalog...</p>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="glass-panel text-center" style={{ padding: '60px', marginTop: '20px' }}>
          <h3 style={{ marginBottom: '10px' }}>No products found</h3>
          <p className="text-muted">Try adjusting your filters or search terms.</p>
        </div>
      ) : (
        <div className="products-grid">
          {filteredProducts.map((product) => (
            <div key={product.id} className="glass-panel product-card">
              <div className="product-image-container">
                <img
                  src={product.image_url}
                  alt={product.name}
                  className="product-image"
                  loading="lazy"
                />
                <span className="product-category-tag">{product.category}</span>
              </div>

              <div className="product-info">
                <Link to={`/product/${product.id}`} className="product-title">
                  {product.name}
                </Link>
                <p className="product-desc">{product.description}</p>
                
                <div className="product-meta">
                  <div>
                    <div className="product-price">${product.price.toFixed(2)}</div>
                    <div style={{ fontSize: '0.75rem', marginTop: '4px' }} className={product.stock > 0 ? 'stock-in' : 'stock-out'}>
                      {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                    </div>
                  </div>

                  <div className="flex gap-8">
                    <Link to={`/product/${product.id}`} className="btn btn-outline btn-sm" style={{ padding: '10px' }} title="View details">
                      <Info size={16} />
                    </Link>
                    <button
                      onClick={() => addToCart(product)}
                      disabled={product.stock <= 0}
                      className="btn btn-cyan btn-sm"
                      style={{ padding: '10px 14px' }}
                    >
                      <ShoppingCart size={16} />
                      Add
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Local keyframe styling */}
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default Catalog;
