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

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// fetch() wrapper: GET requests retry a couple of times on network errors / 5xx.
// The free Render backend sleeps when idle and takes up to a minute to wake up,
// so a single failed or 503 response shouldn't immediately empty the page.
export async function apiFetch(url, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const attempts = method === 'GET' ? 3 : 1;
  let lastError;
  for (let i = 1; i <= attempts; i++) {
    try {
      const res = await fetch(url, options);
      if (res.status >= 500 && i < attempts) {
        await sleep(2000 * i);
        continue;
      }
      return res;
    } catch (err) {
      lastError = err;
      if (i < attempts) {
        await sleep(2000 * i);
      } else {
        throw err;
      }
    }
  }
  throw lastError;
}
