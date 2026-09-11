import React, { useState } from 'react';
import { X, Lock, Mail, User, ShieldCheck, ArrowRight } from 'lucide-react';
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
      const res = await register(
        formData.name,
        formData.email,
        formData.password,
        formData.role
      );
      if (res.success) {
        addToast(`Welcome to Nexus, ${res.user.name}!`, 'success');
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
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.65)',
        backdropFilter: 'blur(4px)',
        zIndex: 5000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '440px',
          backgroundColor: '#ffffff',
          borderRadius: '4px',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.25)',
          padding: '28px',
          position: 'relative',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '16px',
            right: '16px',
            background: 'none',
            border: 'none',
            borderRadius: '50%',
            width: '32px',
            height: '32px',
            color: '#64748b',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <X size={20} />
        </button>

        {/* Header Tabs */}
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#212121', marginBottom: '6px' }}>
            {mode === 'login' ? 'Sign In to Nexus' : 'Create an Account'}
          </h2>
          <p style={{ fontSize: '0.84rem', color: '#64748b' }}>
            {mode === 'login'
              ? 'Access your orders, saved cart, and wishlist'
              : 'Join thousands of shoppers and sellers today'}
          </p>

          <div
            style={{
              display: 'flex',
              backgroundColor: '#f1f5f9',
              borderRadius: '4px',
              padding: '3px',
              marginTop: '14px',
            }}
          >
            <button
              onClick={() => { setMode('login'); setErrorMessage(''); }}
              style={{
                flex: 1,
                padding: '7px',
                borderRadius: '3px',
                border: 'none',
                backgroundColor: mode === 'login' ? '#2874f0' : 'transparent',
                color: mode === 'login' ? '#ffffff' : '#64748b',
                fontWeight: 700,
                fontSize: '0.86rem',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              Sign In
            </button>
            <button
              onClick={() => { setMode('register'); setErrorMessage(''); }}
              style={{
                flex: 1,
                padding: '7px',
                borderRadius: '3px',
                border: 'none',
                backgroundColor: mode === 'register' ? '#2874f0' : 'transparent',
                color: mode === 'register' ? '#ffffff' : '#64748b',
                fontWeight: 700,
                fontSize: '0.86rem',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              Register
            </button>
          </div>
        </div>

        {/* Quick Demo Login Bar */}
        <div
          style={{
            backgroundColor: '#eff6ff',
            border: '1px dashed #bfdbfe',
            borderRadius: '4px',
            padding: '10px 12px',
            marginBottom: '16px',
          }}
        >
          <div style={{ fontSize: '0.74rem', color: '#2874f0', fontWeight: 700, marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <ShieldCheck size={14} />
            ONE-CLICK TEST LOGINS:
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <button
              type="button"
              onClick={() => handleQuickDemo('alex@nexus.com', 'alexpassword123', 'Demo Customer')}
              className="btn btn-secondary btn-sm"
              style={{ fontSize: '0.76rem', padding: '5px 8px', justifyContent: 'center', borderRadius: '2px' }}
            >
              👤 Customer Demo
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemo('admin@nexus.com', 'adminpassword123', 'Nexus Admin')}
              className="btn btn-secondary btn-sm"
              style={{ fontSize: '0.76rem', padding: '5px 8px', justifyContent: 'center', borderRadius: '2px' }}
            >
              👑 Admin Demo
            </button>
          </div>
        </div>

        {errorMessage && (
          <div
            style={{
              padding: '8px 12px',
              borderRadius: '4px',
              backgroundColor: '#fff1f2',
              border: '1px solid #fecdd3',
              color: '#e11d48',
              fontSize: '0.82rem',
              marginBottom: '14px',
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
                <User size={16} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '11px' }} />
                <input
                  type="text"
                  name="name"
                  required
                  placeholder="e.g. Jordan Miller"
                  value={formData.name}
                  onChange={handleChange}
                  className="form-control"
                  style={{ paddingLeft: '38px' }}
                />
              </div>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div style={{ position: 'relative' }}>
              <Mail size={16} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '11px' }} />
              <input
                type="email"
                name="email"
                required
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                className="form-control"
                style={{ paddingLeft: '38px' }}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={16} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '11px' }} />
              <input
                type="password"
                name="password"
                required
                placeholder="••••••••"
                value={formData.password}
                onChange={handleChange}
                className="form-control"
                style={{ paddingLeft: '38px' }}
              />
            </div>
          </div>

          {mode === 'register' && (
            <div className="form-group">
              <label className="form-label">Account Type</label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="form-control"
              >
                <option value="customer">Shopper / Customer</option>
                <option value="admin">Merchant / Admin</option>
              </select>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn btn-buy-now btn-lg"
            style={{ width: '100%', marginTop: '12px', borderRadius: '2px', fontWeight: 800 }}
          >
            <span>{loading ? 'Authenticating...' : mode === 'login' ? 'CONTINUE' : 'CREATE ACCOUNT'}</span>
            <ArrowRight size={16} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default AuthModal;
