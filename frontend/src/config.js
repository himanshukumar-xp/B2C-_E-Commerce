// API base URL used by the frontend.
// - VITE_API_URL env var wins if set (e.g. on Vercel).
// - On localhost: '/api', which Vite proxies to the local backend on port 5000.
// - Anywhere else (the Vercel deployment): the backend is on Render, so use
//   its address directly. CORS on the backend accepts *.vercel.app origins.
const isLocalHost =
  typeof window !== 'undefined' &&
  ['localhost', '127.0.0.1'].includes(window.location.hostname);

const DEFAULT_API_BASE = isLocalHost
  ? '/api'
  : 'https://b2c-e-commerce.onrender.com/api';

export const API_BASE = (import.meta.env.VITE_API_URL || DEFAULT_API_BASE).replace(/\/+$/, '');
