import React, { useState } from 'react';
import { X, Lock, Mail, User, ShieldCheck, ArrowRight, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const AuthModal = ({ isOpen, onClose }) => {
  const { login, register, loading } = useAuth();
  const { addToast } = useToast();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'customer',
  });
  const [errorMessage, setErrorMessage] = useState('');

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setErrorMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (mode === 'login') {
      const res = await login(formData.email, formData.password);
      if (res.success) {
        addToast(`Welcome back, ${res.user.name}!`, 'success');
        onClose();
      } else {
        setErrorMessage(res.message);
      }
    } else {
      if (!formData.name || !formData.email || !formData.password) {
        setErrorMessage('All fields are required');
        return;
      }
      if (formData.password.length < 6) {
        setErrorMessage('Password must be at least 6 characters');
        return;
      }
      const res = await register(
        formData.name,
        formData.email,
        formData.password,
        formData.role
      );
      if (res.success) {
        addToast(`Welcome to Nexus Luxe, ${res.user.name}!`, 'success');
        onClose();
      } else {
        setErrorMessage(res.message);
      }
    }
  };

  // Quick Demo Auto-Fill & Login
  const handleQuickDemo = async (email, password, name) => {
    setErrorMessage('');
    const res = await login(email, password);
    if (res.success) {
      addToast(`Logged in as ${name}!`, 'success');
      onClose();
    } else {
      setErrorMessage(res.message);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="glass-card animate-fade-in"
        style={{
          width: '100%',
          maxWidth: '460px',
          borderRadius: 'var(--radius-xl)',
          padding: '32px',
          position: 'relative',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '20px',
            right: '20px',
            background: 'none',
            border: 'none',
            color: 'var(--text-dim)',
            cursor: 'pointer',
          }}
        >
          <X size={20} />
        </button>

        {/* Brand Header */}
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div
            style={{
              width: '46px',
              height: '46px',
              borderRadius: '12px',
              background: 'var(--primary-gradient)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 12px',
              boxShadow: '0 6px 20px rgba(99, 102, 241, 0.4)',
            }}
          >
            <Sparkles size={24} color="#ffffff" />
          </div>
          <h2 style={{ fontSize: '1.45rem', fontWeight: 800 }}>
            {mode === 'login' ? 'Welcome to Nexus Luxe' : 'Create Your VIP Account'}
          </h2>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-body)', marginTop: '4px' }}>
            {mode === 'login' ? 'Access personalized drops, SuperCoins and order status' : 'Join thousands of technology connoisseurs today'}
          </p>
        </div>

        {/* Tab Switcher */}
        <div
          className="glass-panel"
          style={{
            display: 'flex',
            padding: '4px',
            borderRadius: 'var(--radius-full)',
            marginBottom: '20px',
            gap: '4px',
          }}
        >
          <button
            onClick={() => {
              setMode('login');
              setErrorMessage('');
            }}
            style={{
              flex: 1,
              padding: '8px',
              borderRadius: 'var(--radius-full)',
              border: 'none',
              backgroundColor: mode === 'login' ? 'var(--primary)' : 'transparent',
              color: mode === 'login' ? '#ffffff' : 'var(--text-body)',
              fontWeight: mode === 'login' ? 700 : 500,
              fontSize: '0.86rem',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            Sign In
          </button>
          <button
            onClick={() => {
              setMode('register');
              setErrorMessage('');
            }}
            style={{
              flex: 1,
              padding: '8px',
              borderRadius: 'var(--radius-full)',
              border: 'none',
              backgroundColor: mode === 'register' ? 'var(--primary)' : 'transparent',
              color: mode === 'register' ? '#ffffff' : 'var(--text-body)',
              fontWeight: mode === 'register' ? 700 : 500,
              fontSize: '0.86rem',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            Create Account
          </button>
        </div>

        {errorMessage && (
          <div
            style={{
              backgroundColor: 'rgba(244, 63, 94, 0.12)',
              border: '1px solid rgba(244, 63, 94, 0.3)',
              color: 'var(--accent-rose)',
              borderRadius: 'var(--radius-md)',
              padding: '10px 14px',
              fontSize: '0.84rem',
              marginBottom: '16px',
            }}
          >
            {errorMessage}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit}>
          {mode === 'register' && (
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Alex Johnson"
                  className="form-control"
                  style={{ paddingLeft: '38px' }}
                  required
                />
                <User size={16} color="var(--text-dim)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
              </div>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div style={{ position: 'relative' }}>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@domain.com"
                className="form-control"
                style={{ paddingLeft: '38px' }}
                required
              />
              <Mail size={16} color="var(--text-dim)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: '22px' }}>
            <label className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                className="form-control"
                style={{ paddingLeft: '38px' }}
                required
              />
              <Lock size={16} color="var(--text-dim)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary btn-lg"
            style={{ width: '100%', borderRadius: 'var(--radius-full)', fontWeight: 800 }}
          >
            {loading ? 'Processing...' : mode === 'login' ? 'Sign In to Account' : 'Complete Registration'}
          </button>
        </form>

        {/* Demo Fast Login Buttons */}
        <div style={{ marginTop: '24px', borderTop: '1px solid var(--border-subtle)', paddingTop: '18px' }}>
          <div style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--text-dim)', textAlign: 'center', textTransform: 'uppercase', marginBottom: '10px' }}>
            Instant Demo Sign-In
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <button
              type="button"
              onClick={() => handleQuickDemo('demo@nexus.com', 'password123', 'Demo Customer')}
              className="btn btn-secondary btn-sm"
              style={{ borderRadius: 'var(--radius-md)', fontSize: '0.8rem' }}
            >
              Customer Demo
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemo('admin@nexus.com', 'admin123', 'Nexus Admin')}
              className="btn btn-secondary btn-sm"
              style={{ borderRadius: 'var(--radius-md)', fontSize: '0.8rem' }}
            >
              Admin Demo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthModal;
