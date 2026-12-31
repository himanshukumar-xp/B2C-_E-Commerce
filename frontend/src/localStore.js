// Browser-storage fallback used when the backend API cannot be reached
// (e.g. the Render service is asleep or suspended). Orders and products
// created this way live in localStorage on this device; when the API
// responds, API data is used instead and these helpers are not touched.

const ORDERS_KEY = 'nexus_orders';
const PRODUCTS_KEY = 'nexus_local_products';

function read(key) {
  try {
    const v = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage full/unavailable: demo mode just won't persist
  }
}

export function getLocalOrders() {
  return read(ORDERS_KEY);
}

export function saveLocalOrder(order) {
  const orders = getLocalOrders();
  const i = orders.findIndex((o) => o._id === order._id);
  if (i >= 0) orders[i] = order;
  else orders.unshift(order);
  write(ORDERS_KEY, orders);
  return order;
}

export function updateLocalOrder(id, patch) {
  const orders = getLocalOrders().map((o) => (o._id === id ? { ...o, ...patch } : o));
  write(ORDERS_KEY, orders);
  return orders.find((o) => o._id === id) || null;
}

export function getLocalProducts() {
  return read(PRODUCTS_KEY);
}

export function saveLocalProduct(product) {
  const products = getLocalProducts();
  const i = products.findIndex((p) => p._id === product._id);
  if (i >= 0) products[i] = product;
  else products.unshift(product);
  write(PRODUCTS_KEY, products);
  return product;
}
