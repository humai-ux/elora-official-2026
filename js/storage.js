/**
 * ELORA — Persistent Client State (localStorage)
 * Handles Shopping Bag, Wishlist, Recently Viewed, Demo User Session, and Demo Orders.
 */

const KEYS = {
  CART: 'elora_cart',
  WISHLIST: 'elora_wishlist',
  RECENT: 'elora_recent',
  USER: 'elora_user',
  ORDERS: 'elora_orders',
  ANNOUNCEMENT: 'elora_announcement_closed',
};

export const FREE_SHIPPING_THRESHOLD = 10000;
export const FLAT_SHIPPING_FEE = 350;

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Graceful no-op if storage quota exceeded
  }
}

/* ---------- Wishlist ---------- */
export function getWishlist() {
  const list = readJSON(KEYS.WISHLIST, []);
  return Array.isArray(list) ? list : [];
}

export function isInWishlist(productId) {
  return getWishlist().includes(productId);
}

export function toggleWishlist(productId) {
  const current = getWishlist();
  const exists = current.includes(productId);
  const next = exists ? current.filter((id) => id !== productId) : [...current, productId];
  writeJSON(KEYS.WISHLIST, next);
  window.dispatchEvent(new CustomEvent('elora:state-updated'));
  return !exists;
}

export function removeFromWishlist(productId) {
  const next = getWishlist().filter((id) => id !== productId);
  writeJSON(KEYS.WISHLIST, next);
  window.dispatchEvent(new CustomEvent('elora:state-updated'));
}

/* ---------- Shopping Bag ---------- */
export function getCart() {
  const cart = readJSON(KEYS.CART, []);
  return Array.isArray(cart) ? cart : [];
}

export function getCartCount() {
  return getCart().reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);
}

export function addToCart({ productId, size, color, quantity = 1 }) {
  const cart = getCart();
  const cleanQty = Math.max(1, Math.min(10, Number(quantity) || 1));
  const index = cart.findIndex(
    (item) => item.productId === productId && item.size === size && item.color === color
  );

  if (index > -1) {
    cart[index].quantity = Math.min(10, cart[index].quantity + cleanQty);
  } else {
    cart.push({ productId, size, color, quantity: cleanQty });
  }

  writeJSON(KEYS.CART, cart);
  window.dispatchEvent(new CustomEvent('elora:state-updated'));
  return cart;
}

export function updateCartItemQty(index, deltaOrValue, isAbsolute = false) {
  const cart = getCart();
  if (!cart[index]) return cart;
  const nextQty = isAbsolute ? Number(deltaOrValue) : cart[index].quantity + Number(deltaOrValue);

  if (nextQty <= 0) {
    cart.splice(index, 1);
  } else {
    cart[index].quantity = Math.min(10, nextQty);
  }

  writeJSON(KEYS.CART, cart);
  window.dispatchEvent(new CustomEvent('elora:state-updated'));
  return cart;
}

export function removeCartItem(index) {
  const cart = getCart();
  cart.splice(index, 1);
  writeJSON(KEYS.CART, cart);
  window.dispatchEvent(new CustomEvent('elora:state-updated'));
  return cart;
}

export function clearCart() {
  writeJSON(KEYS.CART, []);
  window.dispatchEvent(new CustomEvent('elora:state-updated'));
}

export function calculateBagTotals(cartItems, productsCatalog) {
  let subtotal = 0;
  for (const item of cartItems) {
    const product = productsCatalog.find((p) => p.id === item.productId);
    if (product) {
      subtotal += product.price * item.quantity;
    }
  }
  const shipping =
    subtotal === 0 ? 0 : subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
  const total = subtotal + shipping;
  return { subtotal, shipping, total };
}

/* ---------- Recently Viewed ---------- */
export function getRecentlyViewed() {
  const list = readJSON(KEYS.RECENT, []);
  return Array.isArray(list) ? list : [];
}

export function addRecentlyViewed(productId) {
  const list = getRecentlyViewed().filter((id) => id !== productId);
  list.unshift(productId);
  writeJSON(KEYS.RECENT, list.slice(0, 6));
}

/* ---------- Demo User Account (Prototype Only) ---------- */
export function getDemoUser() {
  return readJSON(KEYS.USER, null);
}

export function setDemoUser(user) {
  writeJSON(KEYS.USER, user);
  window.dispatchEvent(new CustomEvent('elora:state-updated'));
}

export function clearDemoUser() {
  localStorage.removeItem(KEYS.USER);
  window.dispatchEvent(new CustomEvent('elora:state-updated'));
}

/* ---------- Demo Orders ---------- */
export function getDemoOrders() {
  const orders = readJSON(KEYS.ORDERS, []);
  return Array.isArray(orders) ? orders : [];
}

export function saveDemoOrder(order) {
  const orders = getDemoOrders();
  orders.unshift(order);
  writeJSON(KEYS.ORDERS, orders.slice(0, 10));
}

/* ---------- Announcement Banner ---------- */
export function isAnnouncementClosed() {
  return sessionStorage.getItem(KEYS.ANNOUNCEMENT) === '1';
}

export function closeAnnouncement() {
  sessionStorage.setItem(KEYS.ANNOUNCEMENT, '1');
}
