import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { ShoppingBag, LogOut, User, LayoutDashboard, Store } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { cartItemCount } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/" className="logo">
          <Store size={26} />
          THIRANEX STORE
        </Link>

        <ul className="nav-links">
          <li>
            <NavLink to="/" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
              Catalog
            </NavLink>
          </li>
          
          {user && (
            <li>
              <NavLink to="/my-orders" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
                My Orders
              </NavLink>
            </li>
          )}

          {user && user.role === 'admin' && (
            <li>
              <NavLink to="/admin" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
                <span className="flex align-center gap-8">
                  <LayoutDashboard size={16} />
                  Admin Panel
                </span>
              </NavLink>
            </li>
          )}
        </ul>

        <div className="flex align-center gap-16">
          <Link to="/cart" className="btn btn-outline btn-sm flex align-center gap-8" style={{ padding: '8px 14px' }}>
            <ShoppingBag size={18} />
            Cart
            {cartItemCount > 0 && <span className="badge">{cartItemCount}</span>}
          </Link>

          {user ? (
            <div className="flex align-center gap-16">
              <span className="flex align-center gap-8 text-secondary" style={{ fontSize: '0.9rem' }}>
                <User size={16} className="text-muted" />
                <span className="text-muted">Hello,</span>
                <strong style={{ color: '#00f2fe' }}>{user.username}</strong>
                {user.role === 'admin' && (
                  <span className="badge" style={{ background: 'var(--gradient-cyan)', fontSize: '0.65rem' }}>Admin</span>
                )}
              </span>
              <button onClick={handleLogout} className="btn btn-outline btn-sm flex align-center gap-8" style={{ borderColor: 'rgba(255,107,107,0.3)', color: '#ff6b6b' }}>
                <LogOut size={16} />
                Logout
              </button>
            </div>
          ) : (
            <Link to="/login" className="btn btn-cyan btn-sm">
              Sign In
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
