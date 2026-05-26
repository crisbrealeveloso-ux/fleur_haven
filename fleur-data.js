// ============================================================
//  FLEUR HAVEN — Shared Data Store (fleur-data.js)
//  Manages: stocks, orders, reviews
// ============================================================

// ── ADMIN CONFIG ─────────────────────────────────────────────
const ADMIN_EMAILS = ["admin@fleurhaven.com"];

function isAdminUser() {
  try {
    const user = JSON.parse(localStorage.getItem("fleur_user"));
    return user && user.email && ADMIN_EMAILS.includes(user.email.toLowerCase());
  } catch { return false; }
}

// ── DEFAULT STOCKS ────────────────────────────────────────────
const DEFAULT_STOCKS = {
  "Sweet Heart": 15, "Pink Bubbles": 12, "Into You": 8,
  "Darling Devotion": 10, "Candy Rush": 20, "Blush Rose": 18,
  "Blushed": 14, "Be Mine": 9, "Belle": 11, "Amalia": 16,
  "Esmeralde": 7, "Carmine": 13, "Belinda Tulips": 25,
  "Expressions of Love": 6, "Your Moment": 19, "Sincere Love": 8,
  "Deeply in Love": 12, "Fire Sunset": 15, "Garnet": 10,
  "Pink Puff": 7, "Dawn Sunflower and Fruites": 14, "My Princess": 9,
  "Bernice Teddy Bouquet": 11, "Sweeter Blooms": 13, "Fire Lily": 20,
  "Amity": 16, "Grand Opening Flowers": 5, "Perfect Combination": 18,
  "My Sweet Basket": 22, "Purple Dreams": 10, "Bubble Gum": 15,
  "Eternal Serenity Arrangement": 6,
  "Faith and Adoration Sympathy Flowers": 4,
  "Petals of Quiet Memory": 12, "Peaceful Demise": 8,
  "Condolences Flower Stand": 3, "Funeral Flower Basket": 14,
  "Sympathy Flowers": 9, "Round Condolence Flowers": 7,
  "White Condolence Flowers": 11, "Simple Sympathy Flowers": 16,
  "Multi Color Bouquet": 20, "Pink Mix Bouquet": 17,
  "Basket Of Sun": 23, "Yellow Flower Basket": 19,
  "Garden Bouquet": 25, "Better Days": 13, "Sunshine Galore": 10,
  "Crimson Sun": 15, "Beautiful You": 12, "A Lifetime With You": 8,
  "A Sunny Surprise Love Bundle": 11, "Red Honesty": 14,
  "Peachie": 18, "Carmelite Tulips": 22, "Peach Perfect": 16,
  "Beautiful Heart": 10, "Sunflower and Fruit Basket": 13,
};

// ── STOCK HELPERS ─────────────────────────────────────────────
function getStocks() {
  try {
    const stored = JSON.parse(localStorage.getItem("fleur_stocks") || "{}");
    return { ...DEFAULT_STOCKS, ...stored };
  } catch { return { ...DEFAULT_STOCKS }; }
}
function saveStocks(stocks) { localStorage.setItem("fleur_stocks", JSON.stringify(stocks)); }
function getStock(productName) { return getStocks()[productName] ?? 0; }
function setStock(productName, qty) {
  const stocks = getStocks();
  stocks[productName] = Math.max(0, qty);
  saveStocks(stocks);
}
function decrementStock(productName, qty = 1) {
  const stocks = getStocks();
  stocks[productName] = Math.max(0, (stocks[productName] ?? 0) - qty);
  saveStocks(stocks);
}
function initStocks() {
  const existing = JSON.parse(localStorage.getItem("fleur_stocks") || "null");
  if (!existing) saveStocks({ ...DEFAULT_STOCKS });
}

// ── ORDER HELPERS (localStorage + DB sync) ────────────────────

// NOTE: _dbOrdersLoaded resets to false on every page load (it's a page-scoped var)
let _dbOrdersLoaded = false;

// Helper: get the current user's email from localStorage (doesn't need session)
function _getCurrentUserEmail() {
  try {
    const u = JSON.parse(localStorage.getItem("fleur_user") || "null");
    return u && u.email ? u.email.toLowerCase() : null;
  } catch { return null; }
}

// Sync orders from DB into localStorage on every page load
async function syncOrdersFromDB() {
  if (_dbOrdersLoaded) return;
  _dbOrdersLoaded = true; // set early to prevent double-calls

  const email = _getCurrentUserEmail();
  if (!email) return; // not logged in, nothing to sync

  try {
    // Pass email as GET param as a fallback if PHP session is missing
    const url = `/fleur_haven/api/orders.php?action=get&email=${encodeURIComponent(email)}`;
    const res = await fetch(url, { credentials: "same-origin" });
    if (!res.ok) return;
    const data = await res.json();

    if (data.success && Array.isArray(data.orders) && data.orders.length > 0) {
      const localOrders = JSON.parse(localStorage.getItem("fleur_orders") || "[]");
      const dbIds = new Set(data.orders.map(o => o.id));
      // DB is source of truth; keep any local-only orders not yet saved
      const merged = [...data.orders];
      localOrders.forEach(lo => { if (!dbIds.has(lo.id)) merged.push(lo); });
      localStorage.setItem("fleur_orders", JSON.stringify(merged));
    }
  } catch (e) {
    // Silent fail — localStorage still works as fallback
  }
}

// Save a single order to DB — call this right after placing an order
async function saveOrderToDB(order) {
  try {
    const fd = new FormData();
    fd.append("action", "save");
    fd.append("order", JSON.stringify(order));
    // Send email explicitly as fallback when PHP session is unavailable
    const _email = _getCurrentUserEmail() || (order.userEmail ? order.userEmail.toLowerCase() : null);
    if (_email) fd.append("user_email", _email);
    const res = await fetch("/fleur_haven/api/orders.php", {
      method: "POST",
      body: fd,
      credentials: "same-origin"
    });
    const data = await res.json();
    if (!data.success) {
      console.warn("[FleurHaven] Order DB save failed:", data.message);
    }
    return data.success;
  } catch (e) {
    console.warn("[FleurHaven] Order DB save error:", e);
    return false;
  }
}

// Update order status in DB
async function updateOrderStatusInDB(orderId, newStatus) {
  try {
    const fd = new FormData();
    fd.append("action", "update_status");
    fd.append("order_id", orderId);
    fd.append("status", newStatus);
    await fetch("/fleur_haven/api/orders.php", {
      method: "POST", body: fd, credentials: "same-origin"
    });
  } catch (e) {}
}

// Returns ALL orders from localStorage
function getAllOrders() {
  try { return JSON.parse(localStorage.getItem("fleur_orders") || "[]"); }
  catch { return []; }
}

// Returns current user's orders only
function getOrders() {
  try {
    const user = getLoggedInUser();
    const all = getAllOrders();
    if (!user) return [];
    if (isAdminUser()) return all;
    return all.filter((o) => {
      if (user.id && o.userId) return String(o.userId) === String(user.id);
      if (user.email && o.userEmail) return o.userEmail.toLowerCase() === user.email.toLowerCase();
      return (o.customer && user.name && o.customer === user.name);
    });
  } catch { return []; }
}

function saveOrders(orders) {
  localStorage.setItem("fleur_orders", JSON.stringify(orders));
}

function createOrder(cartItems, deliveryInfo) {
  const all = getAllOrders();
  const id = "FH-" + Date.now().toString().slice(-6);
  const user = getLoggedInUser();
  const order = {
    id,
    date: new Date().toISOString(),
    userId:    user ? user.id    || null : null,
    userEmail: user ? user.email || null : null,
    customer: deliveryInfo.name,
    phone: deliveryInfo.phone,
    address: deliveryInfo.address,
    city: deliveryInfo.city,
    barangay: deliveryInfo.barangay,
    notes: deliveryInfo.notes || "",
    paymentMethod: deliveryInfo.paymentMethod,
    referenceNumber: deliveryInfo.referenceNumber || "",
    items: cartItems,
    total: cartItems.reduce((s, i) => s + i.price * i.qty, 0),
    status: "Order Placed",
    statusHistory: [{ status: "Order Placed", time: new Date().toISOString() }],
    review: null,
  };

  cartItems.forEach((item) => decrementStock(item.name, item.qty));

  all.unshift(order);
  saveOrders(all);

  // Save to DB immediately — this is what makes it survive restarts
  saveOrderToDB(order);

  return order;
}

function updateOrderStatus(orderId, newStatus) {
  const all = getAllOrders();
  const order = all.find((o) => o.id === orderId);
  if (order) {
    order.status = newStatus;
    if (!order.statusHistory) order.statusHistory = [];
    order.statusHistory.push({ status: newStatus, time: new Date().toISOString() });
    saveOrders(all);
    updateOrderStatusInDB(orderId, newStatus);
    saveOrderToDB(order); // keep full record in sync
  }
  return order;
}

function getOrdersByUser(userName) {
  return getAllOrders().filter((o) => o.customer === userName);
}

// ── ADDRESS HELPERS (localStorage + DB sync) ──────────────────

async function syncAddressFromDB() {
  const email = _getCurrentUserEmail();
  if (!email) return;

  try {
    const url = `/fleur_haven/api/address.php?action=get&user_email=${encodeURIComponent(email)}`;
    const res = await fetch(url, { credentials: "same-origin" });
    if (!res.ok) return;
    const data = await res.json();

    if (data.success && data.address) {
      localStorage.setItem(`fleur_saved_address_${email}`, JSON.stringify(data.address));
    }
  } catch (e) {}
}

async function saveAddressToDB(addressData) {
  const email = _getCurrentUserEmail();
  try {
    const fd = new FormData();
    fd.append("action", "save");
    fd.append("address", JSON.stringify(addressData));
    // Send email explicitly as fallback if PHP session is missing
    if (email) fd.append("user_email", email);
    const res = await fetch("/fleur_haven/api/address.php", {
      method: "POST", body: fd, credentials: "same-origin"
    });
    const data = await res.json();
    if (!data.success) {
      console.warn("[FleurHaven] Address DB save failed:", data.message);
    }
  } catch (e) {
    console.warn("[FleurHaven] Address DB save error:", e);
  }
}

// ── REVIEW HELPERS ────────────────────────────────────────────
function getReviews() {
  try { return JSON.parse(localStorage.getItem("fleur_reviews") || "{}"); }
  catch { return {}; }
}
function saveReviews(reviews) { localStorage.setItem("fleur_reviews", JSON.stringify(reviews)); }
function getProductReviews(productName) { return (getReviews()[productName] || []); }
function addReview(productName, reviewer, rating, comment, orderId) {
  const reviews = getReviews();
  if (!reviews[productName]) reviews[productName] = [];
  const review = { id: Date.now(), reviewer, rating, comment, orderId, date: new Date().toISOString() };
  reviews[productName].unshift(review);
  saveReviews(reviews);
  return review;
}
function getAverageRating(productName) {
  const revs = getProductReviews(productName);
  if (!revs.length) return { avg: 0, count: 0 };
  const avg = revs.reduce((s, r) => s + r.rating, 0) / revs.length;
  return { avg: Math.round(avg * 10) / 10, count: revs.length };
}

// ── ORDER STATUS STEPS ─────────────────────────────────────────
const ORDER_STATUSES = [
  "Order Placed",
  "Payment Confirmed",
  "Preparing Your Bouquet",
  "Out for Delivery",
  "Delivered",
];

// ── INIT ──────────────────────────────────────────────────────
initStocks();

// Always sync on page load — _dbOrdersLoaded resets per page
syncOrdersFromDB();
syncAddressFromDB();
