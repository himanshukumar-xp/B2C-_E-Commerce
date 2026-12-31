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

// fetch() wrapper: short per-attempt timeout (4s), optional caller
// AbortSignal, one quick retry for GETs on errors/5xx, and a 15-second
// in-memory cache for successful GETs (keyed by URL + Authorization header,
// cleared by any successful non-GET). Kept short so that when the backend
// is down (Render asleep/suspended) the UI falls back to local data fast
// instead of stalling on every keystroke, while repeat navigations
// (home/shop/search) reuse responses instead of refetching.
const getCache = new Map();
const GET_CACHE_TTL_MS = 15000;

export async function apiFetch(url, options = {}) {
  const { signal: callerSignal, ...rest } = options;
  const method = (rest.method || 'GET').toUpperCase();
  const cacheKey =
    method === 'GET' ? `${url}|${(rest.headers && rest.headers.Authorization) || ''}` : null;
  if (cacheKey) {
    const hit = getCache.get(cacheKey);
    if (hit && Date.now() - hit.time < GET_CACHE_TTL_MS) {
      return hit.res.clone();
    }
  }
  const attempts = method === 'GET' ? 2 : 1;
  let lastError;
  for (let i = 1; i <= attempts; i++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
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
        await sleep(500);
        continue;
      }
      if (res.ok) {
        if (cacheKey && res.status === 200) {
          try {
            getCache.set(cacheKey, { time: Date.now(), res: res.clone() });
          } catch {
            // response already consumed somehow; skip caching
          }
        } else if (method !== 'GET') {
          getCache.clear();
        }
      }
      return res;
    } catch (err) {
      clearTimeout(timer);
      if (callerSignal) callerSignal.removeEventListener('abort', onCallerAbort);
      lastError = err;
      if (callerSignal?.aborted) throw err;
      if (i < attempts) {
        await sleep(500);
      } else {
        throw err;
      }
    }
  }
  throw lastError;
}
