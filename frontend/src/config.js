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

// fetch() wrapper: per-attempt timeout, optional caller AbortSignal, and one
// quick retry for GETs on network errors / 5xx. Kept short so that when the
// backend is down (Render asleep/suspended) the UI falls back to local data
// in about a second instead of stalling for seconds on every keystroke.
export async function apiFetch(url, options = {}) {
  const { signal: callerSignal, ...rest } = options;
  const method = (rest.method || 'GET').toUpperCase();
  const attempts = method === 'GET' ? 2 : 1;
  let lastError;
  for (let i = 1; i <= attempts; i++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    const onCallerAbort = () => controller.abort();
    if (callerSignal) {
      if (callerSignal.aborted) {
        clearTimeout(timer);
        throw new Error('Aborted');
      }
      callerSignal.addEventListener('abort', onCallerAbort, { once: true });
    }
    try {
      const res = await fetch(url, { ...rest, signal: controller.signal });
      clearTimeout(timer);
      if (callerSignal) callerSignal.removeEventListener('abort', onCallerAbort);
      if (res.status >= 500 && i < attempts) {
        await sleep(800);
        continue;
      }
      return res;
    } catch (err) {
      clearTimeout(timer);
      if (callerSignal) callerSignal.removeEventListener('abort', onCallerAbort);
      lastError = err;
      if (callerSignal?.aborted) throw err;
      if (i < attempts) {
        await sleep(800);
      } else {
        throw err;
      }
    }
  }
  throw lastError;
}
