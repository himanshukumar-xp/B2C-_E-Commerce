import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { API_BASE, apiFetch } from '../config';

const AuthContext = createContext();

// Local demo mode: if the backend API can't be reached (e.g. Render asleep or
// suspended), accounts are kept in this browser instead, so browsing, login
// and checkout still work on the deployed frontend. API mode is tried first.
const LOCAL_USERS_KEY = 'nexus_local_users';
const DEMO_USERS = [
  {
    _id: 'local-admin',
    name: 'Nexus Admin',
    email: 'admin@nexus.com',
    password: 'adminpassword123',
    role: 'admin',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
    phone: '',
    address: { street: '', city: '', state: '', postalCode: '', country: 'United States' },
  },
  {
    _id: 'local-customer',
    name: 'Alex Johnson',
    email: 'alex@nexus.com',
    password: 'alexpassword123',
    role: 'customer',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
    phone: '',
    address: { street: '', city: '', state: '', postalCode: '', country: 'United States' },
  },
];

function readLocalUsers() {
  try {
    const stored = JSON.parse(localStorage.getItem(LOCAL_USERS_KEY) || '[]');
    const extra = Array.isArray(stored)
      ? stored.filter((u) => !DEMO_USERS.some((d) => d.email === u.email))
      : [];
    return [...DEMO_USERS, ...extra];
  } catch {
    return DEMO_USERS;
  }
}

function saveLocalUsers(users) {
  try {
    localStorage.setItem(
      LOCAL_USERS_KEY,
      JSON.stringify(users.filter((u) => !DEMO_USERS.some((d) => d.email === u.email)))
    );
  } catch {
    // ignore storage errors in demo mode
  }
}

function toPublicUser(u) {
  return {
    _id: u._id,
    name: u.name,
    email: u.email,
    role: u.role || 'customer',
    avatar: u.avatar || '',
    phone: u.phone || '',
    address: u.address || { street: '', city: '', state: '', postalCode: '', country: 'United States' },
    token: `local-${u._id}-${Date.now()}`,
  };
}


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
      // Backend unreachable / demo account: check this device's local users.
      const cleanEmail = String(email).trim().toLowerCase();
      const found = readLocalUsers().find((u) => u.email === cleanEmail);
      if (found && found.password === String(password)) {
        const pub = toPublicUser(found);
        setUser(pub);
        return { success: true, user: pub };
      }
      return { success: false, message: error.message || 'Failed to login' };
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
      // Backend unreachable: register on this device instead.
      const cleanEmail = String(email).trim().toLowerCase();
      const users = readLocalUsers();
      if (users.some((u) => u.email === cleanEmail)) {
        return { success: false, message: 'An account with this email already exists' };
      }
      const newUser = {
        _id: `local-${Date.now()}`,
        name: String(name).trim(),
        email: cleanEmail,
        password: String(password),
        role: role === 'seller' ? 'seller' : 'customer',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
        phone: '',
        address: { street: '', city: '', state: '', postalCode: '', country: 'United States' },
      };
      saveLocalUsers([...users, newUser]);
      const pub = toPublicUser(newUser);
      setUser(pub);
      return { success: true, user: pub };
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (profileData) => {
    if (!user?.token) return { success: false, message: 'Not authenticated' };
    // Local-mode session: update the stored local user directly.
    if (String(user.token).startsWith('local-')) {
      const users = readLocalUsers();
      const i = users.findIndex((u) => u.email === user.email);
      if (i >= 0) {
        const updated = { ...users[i] };
        if (profileData.name) updated.name = String(profileData.name).trim();
        if (profileData.phone !== undefined) updated.phone = String(profileData.phone).trim();
        if (profileData.avatar) updated.avatar = String(profileData.avatar).trim();
        if (profileData.address) updated.address = { ...updated.address, ...profileData.address };
        if (profileData.password) updated.password = String(profileData.password);
        users[i] = updated;
        saveLocalUsers(users);
        const pub = toPublicUser(updated);
        setUser(pub);
        return { success: true, user: pub };
      }
      return { success: false, message: 'Local user not found' };
    }
    setLoading(true);
    let apiResponded = false;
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
      apiResponded = true;
      if (!res.ok) {
        throw new Error(data.message || 'Profile update failed');
      }
      setUser(data.user);
      return { success: true, user: data.user };
    } catch (error) {
      // Backend didn't respond at all: keep the edits on this device/session
      // instead of failing the save. A real API rejection (apiResponded) or an
      // expired session still returns the error.
      if (!apiResponded && error.message !== 'Your session has expired. Please sign in again.') {
        const updatedUser = {
          ...user,
          name: profileData.name ? String(profileData.name).trim() : user.name,
          phone: profileData.phone !== undefined ? String(profileData.phone).trim() : user.phone,
          avatar: profileData.avatar ? String(profileData.avatar).trim() : user.avatar,
          address: { ...user.address, ...(profileData.address || {}) },
        };
        setUser(updatedUser);
        return { success: true, user: updatedUser };
      }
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
