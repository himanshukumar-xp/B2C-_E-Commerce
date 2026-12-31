// API base URL used by the frontend.
// Local dev: unset, so '/api' is used and Vite proxies it to localhost:5000.
// Vercel (frontend) + Render (backend): set VITE_API_URL in the Vercel
// project env vars to e.g. https://b2c-e-commerce.onrender.com/api and redeploy.
export const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');
