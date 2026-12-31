import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { API_BASE, apiFetch } from '../config';

const AuthContext = createContext();


export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('nexus_user');
      if (!stored) return null;
      const parsed = JSON.parse(stored);
      // Basic sanity check on stored object
      if (parsed && typeof parsed === 'object' && parsed.token) {
        return parsed;
      }
      localStorage.removeItem('nexus_user');
      return null;
    } catch (e) {
      localStorage.removeItem('nexus_user');
      return null;
    }
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user && user.token) {
      localStorage.setItem('nexus_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('nexus_user');
    }
  }, [user]);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('nexus_user');
  }, []);

  const login = async (email, password) => {
    if (!email || !password) {
      return { success: false, message: 'Please provide both email and password' };
    }

    setLoading(true);
    try {
      const res = await apiFetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: String(email).trim(), password: String(password) }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to login');
      }
      setUser(data.user);
      return { success: true, user: data.user };
    } catch (error) {
      return { success: false, message: error.message };
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password, role = 'customer') => {
    if (!name || !email || !password) {
      return { success: false, message: 'Please provide name, email, and password' };
    }
    if (password.length < 6) {
      return { success: false, message: 'Password must be at least 6 characters long' };
    }

    setLoading(true);
    try {
      const res = await apiFetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: String(name).trim(),
          email: String(email).trim(),
          password: String(password),
          role: role === 'seller' ? 'seller' : 'customer',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to register');
      }
      setUser(data.user);
      return { success: true, user: data.user };
    } catch (error) {
      return { success: false, message: error.message };
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (profileData) => {
    if (!user?.token) return { success: false, message: 'Not authenticated' };
    setLoading(true);
    try {
      const res = await apiFetch(`${API_BASE}/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`,
        },
        body: JSON.stringify(profileData),
      });

      if (res.status === 401) {
        // Expired or invalid token - automatically log out
        logout();
        throw new Error('Your session has expired. Please sign in again.');
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Profile update failed');
      }
      setUser(data.user);
      return { success: true, user: data.user };
    } catch (error) {
      return { success: false, message: error.message };
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token: user?.token || null,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin',
        loading,
        login,
        register,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
