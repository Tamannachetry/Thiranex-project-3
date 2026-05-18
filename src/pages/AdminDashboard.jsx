import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Plus, Edit2, Trash2, X, ShoppingBag, ListOrdered, ClipboardList, CheckCircle, Package } from 'lucide-react';

const AdminDashboard = () => {
  const { user, token } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create'); // 'create' or 'edit'
  const [selectedProductId, setSelectedProductId] = useState(null);

  // Form State
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [category, setCategory] = useState('Electronics');
  const [stock, setStock] = useState('');
  const [formError, setFormError] = useState('');

  // Safeguard: Redirect non-admins
  useEffect(() => {
    if (!loading) {
      if (!user || user.role !== 'admin') {
        alert('Access Denied: Admin role required.');
        navigate('/');
      }
    }
  }, [user, loading, navigate]);

  // Load Data
  const loadData = async () => {
    if (!token) return;
    setLoading(true);
    try {
      // Fetch Products
      const prodRes = await fetch('http://localhost:5000/api/products');
      if (prodRes.ok) {
        const prodData = await prodRes.json();
        setProducts(prodData);
      }

      // Fetch All Orders
      const orderRes = await fetch('http://localhost:5000/api/orders', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (orderRes.ok) {
        const orderData = await orderRes.json();
        setOrders(orderData);
      }
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [token]);

  // Open creation modal
  const handleOpenCreate = () => {
    setModalMode('create');
    setSelectedProductId(null);
    setName('');
    setDescription('');
    setPrice('');
    setImageUrl('');
    setCategory('Electronics');
    setStock('');
    setFormError('');
    setIsModalOpen(true);
  };

  // Open edit modal
  const handleOpenEdit = (product) => {
    setModalMode('edit');
    setSelectedProductId(product.id);
    setName(product.name);
    setDescription(product.description);
    setPrice(product.price);
    setImageUrl(product.image_url);
    setCategory(product.category);
    setStock(product.stock);
    setFormError('');
    setIsModalOpen(true);
  };

  // Handle Product Submit (Create / Edit)
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!name || !description || price === '' || !imageUrl || !category || stock === '') {
      setFormError('All fields are required.');
      return;
    }

    const productPayload = {
      name,
      description,
      price: Number(price),
      image_url: imageUrl,
      category,
      stock: Number(stock)
    };

    try {
      const url = modalMode === 'create'
        ? 'http://localhost:5000/api/products'
        : `http://localhost:5000/api/products/${selectedProductId}`;
      
      const method = modalMode === 'create' ? 'POST' : 'PUT';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(productPayload)
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Action failed.');
      }

      setIsModalOpen(false);
      loadData(); // Reload list
    } catch (err) {
      setFormError(err.message || 'An error occurred.');
    }
  };

  // Handle Product Delete
  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Are you absolutely sure you want to delete this product?')) return;

    try {
      const res = await fetch(`http://localhost:5000/api/products/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setProducts(products.filter((p) => p.id !== id));
      } else {
        const data = await res.json();
        alert(data.message || 'Delete failed.');
      }
    } catch (err) {
      console.error('Error deleting product:', err);
    }
  };

  // Handle Order Status Update
  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const res = await fetch(`http://localhost:5000/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (res.ok) {
        setOrders(orders.map((ord) => ord.id === orderId ? { ...ord, status: newStatus } : ord));
      } else {
        const data = await res.json();
        alert(data.message || 'Failed to update order status.');
      }
    } catch (err) {
      console.error('Error updating status:', err);
    }
  };

  const formatDate = (isoString) => {
    return new Date(isoString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (!user || user.role !== 'admin') {
    return (
      <div className="main-layout text-center" style={{ padding: '80px 0' }}>
        <h2>Checking Credentials...</h2>
      </div>
    );
  }

  return (
    <div className="main-layout animate-fade-in">
      <div className="catalog-header" style={{ marginBottom: '24px' }}>
        <h1 className="section-title">Admin Management Portal</h1>
      </div>

      {/* Tabs Menu */}
      <div className="admin-nav">
        <button
          onClick={() => setActiveTab('products')}
          className={`admin-tab ${activeTab === 'products' ? 'active' : ''}`}
        >
          <span className="flex align-center gap-8">
            <ClipboardList size={18} />
            Products Inventory ({products.length})
          </span>
        </button>
        <button
          onClick={() => setActiveTab('orders')}
          className={`admin-tab ${activeTab === 'orders' ? 'active' : ''}`}
        >
          <span className="flex align-center gap-8">
            <ListOrdered size={18} />
            Customer Orders ({orders.length})
          </span>
        </button>
      </div>

      {loading ? (
        <div className="text-center" style={{ padding: '60px 0' }}>
          <div style={{ display: 'inline-block', width: '40px', height: '40px', border: '3px solid rgba(255,255,255,0.1)', borderTopColor: '#00f2fe', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
          <p className="text-muted mt-4">Syncing inventory and logs...</p>
        </div>
      ) : activeTab === 'products' ? (
        /* ==================== PRODUCTS TAB ==================== */
        <div className="admin-panel animate-fade-in">
          <div className="admin-action-row">
            <h2 style={{ fontSize: '1.4rem' }}>Catalog Inventory</h2>
            <button onClick={handleOpenCreate} className="btn btn-cyan btn-sm flex align-center gap-8">
              <Plus size={16} /> Add New Product
            </button>
          </div>

          <div className="glass-panel admin-table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Product Details</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((prod) => (
                  <tr key={prod.id}>
                    <td>
                      <img src={prod.image_url} alt={prod.name} style={{ width: '48px', height: '48px', objectFit: 'cover', borderRadius: '6px', background: '#121826' }} />
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, color: '#fff' }}>{prod.name}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '300px' }}>
                        {prod.description}
                      </div>
                    </td>
                    <td><span className="product-category-tag" style={{ position: 'static', padding: '2px 8px' }}>{prod.category}</span></td>
                    <td style={{ fontFamily: 'var(--font-display)', fontWeight: 600 }}>${prod.price.toFixed(2)}</td>
                    <td>
                      <span className={prod.stock > 0 ? 'stock-in' : 'stock-out'} style={{ fontWeight: 600 }}>
                        {prod.stock} units
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div className="admin-actions" style={{ justifyContent: 'flex-end' }}>
                        <button onClick={() => handleOpenEdit(prod)} className="action-icon-btn edit" title="Edit Product">
                          <Edit2 size={16} />
                        </button>
                        <button onClick={() => handleDeleteProduct(prod.id)} className="action-icon-btn delete" title="Delete Product">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* ==================== ORDERS TAB ==================== */
        <div className="admin-panel animate-fade-in">
          <h2 style={{ fontSize: '1.4rem', marginBottom: '8px' }}>Active Transactions Log</h2>

          <div className="glass-panel admin-table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order Info</th>
                  <th>Customer Profile</th>
                  <th>Order Items</th>
                  <th>Shipping Address</th>
                  <th>Total Amount</th>
                  <th>Fulfillment Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <div style={{ fontWeight: 600, color: '#fff' }}>#ORD-{String(order.id).padStart(4, '0')}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{formatDate(order.created_at)}</div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 500 }}>{order.username}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{order.email}</div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', maxWidth: '240px' }}>
                        {order.items.map((item) => (
                          <div key={item.id} style={{ fontSize: '0.85rem' }} className="flex align-center gap-8">
                            <span style={{ color: 'var(--neon-cyan)', fontWeight: 600 }}>{item.quantity}x</span>
                            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={item.product_name}>
                              {item.product_name}
                            </span>
                          </div>
                        ))}
                      </div>
                    </td>
                    <td style={{ fontSize: '0.85rem', maxWidth: '180px', wordBreak: 'break-word' }}>{order.shipping_address}</td>
                    <td style={{ fontFamily: 'var(--font-display)', fontWeight: 700, color: '#fff' }}>${order.total_amount.toFixed(2)}</td>
                    <td>
                      <select
                        value={order.status}
                        onChange={(e) => handleStatusChange(order.id, e.target.value)}
                        className="form-input"
                        style={{ padding: '6px 12px', fontSize: '0.85rem', width: '130px', background: 'rgba(8,10,15,0.8)', borderColor: 'rgba(255,255,255,0.1)' }}
                      >
                        <option value="pending" style={{ background: '#0e121a' }}>Pending</option>
                        <option value="processing" style={{ background: '#0e121a' }}>Processing</option>
                        <option value="shipped" style={{ background: '#0e121a' }}>Shipped</option>
                        <option value="delivered" style={{ background: '#0e121a' }}>Delivered</option>
                        <option value="cancelled" style={{ background: '#0e121a' }}>Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================== CREATE / EDIT MODAL ==================== */}
      {isModalOpen && (
        <div className="modal-overlay animate-fade-in">
          <div className="glass-panel modal-content">
            <button onClick={() => setIsModalOpen(false)} className="modal-close-btn">
              <X size={20} />
            </button>

            <h3 style={{ fontSize: '1.5rem', marginBottom: '24px', fontFamily: 'var(--font-display)' }}>
              {modalMode === 'create' ? 'Add New Product Spec' : 'Edit Product Spec'}
            </h3>

            {formError && (
              <div className="alert-banner alert-error" style={{ marginBottom: '16px' }}>
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleFormSubmit}>
              <div className="input-group">
                <label className="input-label">Product Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Apex Carbon Keyboard"
                  className="form-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="form-grid">
                <div className="input-group">
                  <label className="input-label">Category</label>
                  <select
                    className="form-input"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    style={{ background: 'rgba(8,10,15,0.8)' }}
                  >
                    <option value="Electronics">Electronics</option>
                    <option value="Fashion">Fashion</option>
                    <option value="Home & Living">Home & Living</option>
                  </select>
                </div>

                <div className="input-group">
                  <label className="input-label">Image URL</label>
                  <input
                    type="url"
                    required
                    placeholder="https://images.unsplash.com/..."
                    className="form-input"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-grid">
                <div className="input-group">
                  <label className="input-label">Unit Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    placeholder="149.50"
                    className="form-input"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                  />
                </div>

                <div className="input-group">
                  <label className="input-label">Inventory Stock</label>
                  <input
                    type="number"
                    min="0"
                    required
                    placeholder="25"
                    className="form-input"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                  />
                </div>
              </div>

              <div className="input-group">
                <label className="input-label">Product Description</label>
                <textarea
                  required
                  placeholder="Detail the active specifications, capabilities and sizing..."
                  className="form-textarea"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn-cyan" style={{ width: '100%', marginTop: '8px' }}>
                {modalMode === 'create' ? 'Publish Product' : 'Save Modifications'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Local keyframe spin */}
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
};

export default AdminDashboard;
