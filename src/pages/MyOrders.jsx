import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Package, Clock, ShieldCheck, HelpCircle } from 'lucide-react';

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user, token } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }

    const fetchOrders = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/orders/my-orders', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        if (res.ok) {
          const data = await res.json();
          setOrders(data);
        }
      } catch (err) {
        console.error('Error fetching orders:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [token, navigate]);

  const formatDate = (isoString) => {
    const d = new Date(isoString);
    return d.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'pending': return 'status-pending';
      case 'processing': return 'status-processing';
      case 'shipped': return 'status-shipped';
      case 'delivered': return 'status-delivered';
      case 'cancelled': return 'status-cancelled';
      default: return '';
    }
  };

  if (loading) {
    return (
      <div className="main-layout text-center" style={{ padding: '100px 0' }}>
        <div style={{ display: 'inline-block', width: '40px', height: '40px', border: '3px solid rgba(255,255,255,0.1)', borderTopColor: '#00f2fe', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
        <p className="text-muted mt-4">Loading your purchase history...</p>
      </div>
    );
  }

  return (
    <div className="main-layout animate-fade-in">
      <h1 className="section-title mb-4">Track Your Orders</h1>

      {orders.length === 0 ? (
        <div className="glass-panel text-center" style={{ padding: '60px', maxWidth: '600px', margin: '0 auto' }}>
          <Package size={50} className="text-muted" style={{ marginBottom: '20px' }} />
          <h3 style={{ marginBottom: '10px' }}>No Orders Found</h3>
          <p className="text-muted" style={{ marginBottom: '24px' }}>It looks like you haven't placed any orders yet. Visit our catalog and find something you like!</p>
          <Link to="/" className="btn btn-cyan">Go Shopping</Link>
        </div>
      ) : (
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          {orders.map((order) => (
            <div key={order.id} className="glass-panel order-card">
              <div className="order-header">
                <div className="order-meta">
                  <div className="order-id">Order #ORD-{String(order.id).padStart(4, '0')}</div>
                  <div className="order-date flex align-center gap-8">
                    <Clock size={12} />
                    Placed on: {formatDate(order.created_at)}
                  </div>
                </div>

                <span className={`status-badge ${getStatusClass(order.status)}`}>
                  {order.status}
                </span>
              </div>

              {/* Order items listing */}
              <div className="order-items">
                {order.items.map((item) => (
                  <div key={item.id} className="order-item">
                    <div className="flex align-center gap-16">
                      <img
                        src={item.image_url}
                        alt={item.product_name}
                        style={{ width: '48px', height: '48px', borderRadius: '6px', objectFit: 'cover', background: '#121826' }}
                      />
                      <div>
                        <div className="order-item-desc" style={{ fontWeight: 600, color: '#fff' }}>
                          {item.product_name}
                        </div>
                        <div style={{ fontSize: '0.8rem' }} className="text-muted">
                          Qty: {item.quantity} × ${item.price.toFixed(2)}
                        </div>
                      </div>
                    </div>
                    <div className="order-item-price">
                      ${(item.quantity * item.price).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>

              {/* Order Footer */}
              <div className="order-footer">
                <div className="order-address">
                  <strong>Ship to:</strong> {order.shipping_address}
                </div>
                <div className="text-center">
                  <span className="text-muted" style={{ fontSize: '0.8rem', marginRight: '8px' }}>Total paid:</span>
                  <span className="order-total-price">${order.total_amount.toFixed(2)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyOrders;
