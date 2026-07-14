/* ============================================================
   LuxeThreads — FakeStoreAPI integration + Cart (shared file)
   API: https://fakestoreapi.com/products
   ============================================================ */

var API_BASE = 'https://fakestoreapi.com/products';
var CART_KEY = 'lt_cart';
var ALL_PRODUCTS = []; // populated after fetchAllProducts() runs

/* ---------- Helpers ---------- */
function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

function truncate(str, len) {
  str = String(str);
  return str.length > len ? str.slice(0, len).trim() + '…' : str;
}

function titleCase(str) {
  return String(str).replace(/\b\w/g, function (c) { return c.toUpperCase(); });
}

function formatPrice(n) {
  return '$' + Number(n).toFixed(2);
}

function starsHTML(rate) {
  var full = Math.round(rate || 4);
  if (full > 5) full = 5;
  if (full < 0) full = 0;
  return '★★★★★'.slice(0, full) + '☆☆☆☆☆'.slice(0, 5 - full);
}

/* ---------- API calls ---------- */
function fetchAllProducts() {
  return fetch(API_BASE)
    .then(function (res) { return res.json(); })
    .then(function (data) { ALL_PRODUCTS = data; return data; });
}

function fetchProductById(id) {
  return fetch(API_BASE + '/' + id).then(function (res) { return res.json(); });
}

function fetchByCategory(cat) {
  return fetch(API_BASE + '/category/' + encodeURIComponent(cat)).then(function (res) { return res.json(); });
}

/* ---------- Cart (localStorage) ---------- */
function getCart() {
  try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
  catch (e) { return []; }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function addToCart(product, qty) {
  qty = qty || 1;
  var cart = getCart();
  var existing = cart.filter(function (i) { return i.id === product.id; })[0];
  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({
      id: product.id,
      title: product.title,
      price: product.price,
      image: product.image,
      category: product.category,
      qty: qty
    });
  }
  saveCart(cart);
  updateCartBadge();
}

function removeFromCart(id) {
  var cart = getCart().filter(function (i) { return i.id !== id; });
  saveCart(cart);
  updateCartBadge();
}

function setCartQty(id, qty) {
  var cart = getCart();
  cart.forEach(function (i) { if (i.id === id) i.qty = Math.max(1, qty); });
  saveCart(cart);
  updateCartBadge();
}

function cartCount() {
  return getCart().reduce(function (sum, i) { return sum + i.qty; }, 0);
}

function cartSubtotal() {
  return getCart().reduce(function (sum, i) { return sum + i.qty * i.price; }, 0);
}

function updateCartBadge() {
  var count = cartCount();
  document.querySelectorAll('.cart-count, #cartBadge').forEach(function (el) {
    el.textContent = count;
  });
}

/* Run on every page load */
document.addEventListener('DOMContentLoaded', updateCartBadge);
