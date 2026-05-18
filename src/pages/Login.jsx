import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, LogIn, AlertCircle } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      // Redirect to the page they were trying to access or homepage
      const origin = location.state?.from?.pathname || '/';
      navigate(origin);
    } catch (err) {
      setError(err.message || 'Incorrect email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="main-layout animate-fade-in" style={{ display: 'flex', justifyContent: 'center' }}>
      <div className="glass-panel auth-container">
        <div className="auth-header">
          <div className="auth-title">Welcome Back</div>
          <p className="auth-subtitle">Sign in to your account to continue shopping</p>
        </div>

        {error && (
          <div className="alert-banner alert-error">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label className="input-label">Email Address</label>
            <div style={{ position: 'relative' }}>
              <input
                type="email"
                required
                className="form-input"
                style={{ paddingLeft: '44px' }}
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Mail size={18} className="text-muted" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Password</label>
            <div style={{ position: 'relative' }}>
              <input
                type="password"
                required
                className="form-input"
                style={{ paddingLeft: '44px' }}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <Lock size={18} className="text-muted" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn btn-cyan" style={{ width: '100%', marginTop: '12px' }}>
            {loading ? 'Authenticating...' : (
              <>
                <LogIn size={18} />
                Sign In
              </>
            )}
          </button>
        </form>

        <div className="auth-footer">
          Don't have an account? <Link to="/register" className="auth-link">Create Account</Link>
        </div>

        {/* Informative credentials reminder to help the user test */}
        <div className="glass-panel" style={{ marginTop: '24px', padding: '16px', fontSize: '0.8rem', borderColor: 'rgba(0, 242, 254, 0.15)', background: 'rgba(0, 242, 254, 0.02)' }}>
          <strong style={{ color: 'var(--neon-cyan)', display: 'block', marginBottom: '6px' }}>Demo Accounts:</strong>
          <div style={{ marginBottom: '4px' }}>
            <span style={{ color: '#fff' }}>User:</span> user@store.com / user123
          </div>
          <div>
            <span style={{ color: '#fff' }}>Admin:</span> admin@store.com / admin123
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
