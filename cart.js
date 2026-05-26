// ============================================================
//  FLEUR HAVEN — Shared Cart System (cart.js)
//  Include on EVERY page AFTER fleur-data.js and script.js
// ============================================================

const CART_API = "/fleur_haven/api/cart.php";

// ── AUTH HELPER ───────────────────────────────────────────────
function getLoggedInUser() {
  try {
    const localUser = localStorage.getItem("fleur_user");
    const sessionUser = sessionStorage.getItem("fleur_user");
    const rawUser = localUser || sessionUser;
    if (!rawUser) return null;

    const user = JSON.parse(rawUser);

    // Keep both storages in sync to avoid random logout issues
    localStorage.setItem("fleur_user", JSON.stringify(user));
    sessionStorage.setItem("fleur_user", JSON.stringify(user));

    return user;
  } catch (e) {
    return null;
  }
}
function isLoggedIn() {
  return getLoggedInUser() !== null;
}

// ── STORAGE HELPERS ───────────────────────────────────────────
function getCart() {
  try {
    return JSON.parse(localStorage.getItem("fleurCart") || "[]");
  } catch (e) {
    return [];
  }
}
function saveCart(cart) {
  localStorage.setItem("fleurCart", JSON.stringify(cart));
  updateAllBadges();
}
function clearLocalCart() {
  localStorage.removeItem("fleurCart");
  updateAllBadges();
}

// ── BADGE UPDATE ──────────────────────────────────────────────
function updateAllBadges() {
  const totalQty = getCart().reduce((sum, item) => sum + item.qty, 0);
  document.querySelectorAll(".cart-badge").forEach((el) => {
    el.textContent = totalQty;
    el.style.display = totalQty > 0 ? "flex" : "none";
  });
}

// ── DB SYNC ───────────────────────────────────────────────────
async function loadCartFromDB() {
  try {
    const res = await fetch(`${CART_API}?action=get`, {
      credentials: "same-origin",
    });
    const data = await res.json();
    if (data.success && Array.isArray(data.cart)) {
      const dbCart = data.cart.map((item) => ({
        name: item.name,
        price: Number(item.price),
        img: item.img,
        qty: Number(item.quantity),
      }));
      saveCart(dbCart);
      if (document.getElementById("cartItems")) renderCart();
    }
  } catch (err) {
    console.warn("cart.js: loadCartFromDB failed", err);
  }
}

async function dbAdd(name, price, img, qty) {
  const fd = new FormData();
  fd.append("action", "add");
  fd.append("name", name);
  fd.append("price", price);
  fd.append("img", img);
  fd.append("quantity", qty);
  try {
    await fetch(CART_API, {
      method: "POST",
      body: fd,
      credentials: "same-origin",
    });
  } catch (err) {
    console.warn("cart.js: dbAdd failed", err);
  }
}

async function dbUpdate(name, qty) {
  const fd = new FormData();
  fd.append("action", "update");
  fd.append("name", name);
  fd.append("quantity", qty);
  try {
    await fetch(CART_API, {
      method: "POST",
      body: fd,
      credentials: "same-origin",
    });
  } catch (err) {
    console.warn("cart.js: dbUpdate failed", err);
  }
}

async function dbRemove(name) {
  const fd = new FormData();
  fd.append("action", "remove");
  fd.append("name", name);
  try {
    await fetch(CART_API, {
      method: "POST",
      body: fd,
      credentials: "same-origin",
    });
  } catch (err) {
    console.warn("cart.js: dbRemove failed", err);
  }
}

async function mergeGuestCartToDB() {
  const guestCart = getCart();
  if (!guestCart.length) return;
  for (const item of guestCart)
    await dbAdd(item.name, item.price, item.img, item.qty);
}

// ── ADD TO CART ───────────────────────────────────────────────
function addToCart(name, price, img, qty) {
  qty = qty || 1;

  // Stock check
  if (typeof getStock === "function") {
    const available = getStock(name);
    const cart = getCart();
    const existing = cart.find((i) => i.name === name);
    const currentInCart = existing ? existing.qty : 0;
    if (available === 0) {
      showOutOfStockToast(name);
      return;
    }
    if (currentInCart + qty > available) {
      showStockLimitToast(name, available, currentInCart);
      return;
    }
  }

  // 1. Update localStorage IMMEDIATELY — synchronous, instant UI
  const cart = getCart();
  const existing = cart.find((i) => i.name === name);
  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({ name, price, img, qty });
  }
  saveCart(cart);
  showToast(name);

  // 2. DB sync in background (fire-and-forget, never blocks UI)
  if (isLoggedIn()) dbAdd(name, price, img, qty);
}

// ── REMOVE / UPDATE ───────────────────────────────────────────
function removeFromCart(name) {
  saveCart(getCart().filter((i) => i.name !== name));
  if (isLoggedIn()) dbRemove(name);
}

function updateQty(name, qty) {
  if (qty <= 0) {
    removeFromCart(name);
    return;
  }
  const cart = getCart();
  const item = cart.find((i) => i.name === name);
  if (item) {
    item.qty = qty;
    saveCart(cart);
    if (isLoggedIn()) dbUpdate(name, qty);
  }
}

// ── LOGOUT ────────────────────────────────────────────────────
async function logoutUser() {
  try {
    await fetch("/fleur_haven/api/logout.php");
  } catch (e) {}
  clearLocalCart();
  localStorage.removeItem("fleur_user");
  sessionStorage.removeItem("fleur_user");
  window.location.href = "/fleur_haven/Account.html";
}

// ── TOAST ─────────────────────────────────────────────────────
function showToast(name) {
  if (typeof fleurToast === "function") {
    fleurToast(`"<strong>${name}</strong>" added to cart`, "cart", 3000, [
      { label: "View Cart", fn: openCartDrawer },
    ]);
  }
}

function showOutOfStockToast(name) {
  if (typeof fleurToast === "function")
    fleurToast(`"<strong>${name}</strong>" is out of stock`, "stock", 3500);
}

function showStockLimitToast(name, available, inCart) {
  const remaining = available - inCart;
  const msg = `Only <strong>${available}</strong> "${name}" available${remaining <= 0 ? " — already in cart" : `, ${remaining} more can be added`}`;
  if (typeof fleurToast === "function") fleurToast(msg, "warning", 3500);
}

// ── BADGE INJECTION ───────────────────────────────────────────
function ensureBadges() {
  document.querySelectorAll(".bag-icon").forEach((icon) => {
    if (!icon.querySelector(".cart-badge")) {
      icon.style.position = "relative";
      const b = document.createElement("span");
      b.className = "cart-badge";
      Object.assign(b.style, {
        position: "absolute",
        top: "-8px",
        right: "-8px",
        background: "#1a1a1a",
        color: "#fff",
        borderRadius: "50%",
        width: "17px",
        height: "17px",
        fontSize: "10px",
        display: "none",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "'Jost',sans-serif",
        pointerEvents: "none",
      });
      icon.appendChild(b);
    }
  });
}

// ── PAGE WIRING ───────────────────────────────────────────────

function wireHomePage() {
  // Direct binding — home page buttons don't get rebuilt
  document.querySelectorAll(".add-to-cart").forEach((btn) => {
    if (btn.dataset.cartBound) return;
    btn.dataset.cartBound = "1";
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const card = btn.closest(".Product");
      if (!card) return;
      const name = card.querySelector("h5")?.textContent?.trim();
      const price = parsePHP(card.querySelector(".sale-price")?.textContent);
      const img = card.querySelector("img")?.src || "";
      if (name) addToCart(name, price, img);
    });
  });
}

function wireShopPage() {
  // Use EVENT DELEGATION on the grid container so it works even after
  // the stock-badge script rebuilds/reorders elements inside cards.
  const grid =
    document.querySelector(".shop-grid") ||
    document.querySelector(".shop-section") ||
    document.body;
  if (grid._shopCartBound) return;
  grid._shopCartBound = true;

  grid.addEventListener("click", (e) => {
    const btn = e.target.closest(".quick-add");
    if (!btn || btn.disabled) return;
    e.preventDefault();
    const card = btn.closest(".shop-card");
    if (!card) return;
    const name = card.querySelector("h5")?.textContent?.trim();
    const price = parsePHP(card.querySelector(".sale-price")?.textContent);
    const img = card.querySelector(".shop-img-wrapper img")?.src || "";
    if (name) addToCart(name, price, img);
  });
}

function wireProductPage() {
  const btn = document.querySelector(".add-to-cart-detail");
  if (!btn || btn.dataset.cartBound) return;
  btn.dataset.cartBound = "1";
  btn.addEventListener("click", () => {
    const params = new URLSearchParams(window.location.search);
    const name = params.get("name");
    if (!name) {
      console.warn("cart.js: no ?name= in URL");
      return;
    }
    const productData = typeof products !== "undefined" ? products[name] : null;
    let price = 0,
      img = "";
    if (productData) {
      price = parsePHP(productData.sale);
      img = productData.img;
    } else {
      price = parsePHP(document.getElementById("detailSale")?.textContent);
      img = document.getElementById("detailImg")?.src || "";
    }
    const qty = parseInt(document.getElementById("qtyValue")?.textContent) || 1;
    addToCart(name, price, img, qty);
  });
}

// ── CART PAGE RENDER ──────────────────────────────────────────
function renderCart() {
  const cart = getCart();
  const container = document.getElementById("cartItems");
  const emptyEl = document.getElementById("cartEmpty");
  const footerEl = document.getElementById("cartFooter");
  const titleEl = document.getElementById("cartTitle");
  const subtotalLbl = document.getElementById("subtotalLabel");
  const subtotalAmt = document.getElementById("subtotalAmount");

  if (!container) return;
  container.innerHTML = "";

  if (cart.length === 0) {
    if (emptyEl) emptyEl.style.display = "flex";
    if (footerEl) footerEl.style.display = "none";
    if (titleEl) titleEl.textContent = "Cart (0)";
    updateAllBadges();
    return;
  }

  const totalQty = cart.reduce((s, i) => s + i.qty, 0);
  const totalPrice = cart.reduce((s, i) => s + i.price * i.qty, 0);

  if (titleEl) titleEl.textContent = `Cart (${totalQty})`;
  if (subtotalLbl)
    subtotalLbl.textContent = `Subtotal (${totalQty} item${totalQty !== 1 ? "s" : ""})`;
  if (subtotalAmt)
    subtotalAmt.textContent = "₱" + totalPrice.toLocaleString("en-PH") + ".00";
  if (emptyEl) emptyEl.style.display = "none";
  if (footerEl) footerEl.style.display = "block";

  cart.forEach((item) => {
    const row = document.createElement("div");
    row.className = "cart-item";
    row.dataset.name = item.name;

    const stockMax = typeof getStock === "function" ? getStock(item.name) : 99;
    const dropdownMax = Math.max(item.qty, stockMax, 10);
    let opts = "";
    for (let n = 1; n <= dropdownMax; n++) {
      opts += `<option value="${n}"${item.qty === n ? " selected" : ""}>${n}</option>`;
    }

    row.innerHTML = `
      <div class="cart-item-img">
        <img src="${item.img}" alt="${item.name}" onerror="this.parentElement.style.background='#e6e4de';this.style.display='none'" />
      </div>
      <div class="cart-item-info">
        <h5>${item.name}</h5>
        <p class="item-variant">Fresh Bouquet</p>
        <p class="item-price">₱${item.price.toLocaleString("en-PH")}.00</p>
      </div>
      <div class="cart-item-controls">
        <div class="qty-select-wrap"><select class="qty-select">${opts}</select></div>
        <button class="remove-btn">Remove</button>
      </div>`;

    row.querySelector(".qty-select").addEventListener("change", (e) => {
      updateQty(item.name, parseInt(e.target.value));
      renderCart();
    });

    row.querySelector(".remove-btn").addEventListener("click", () => {
      row.style.transition = "opacity 0.3s, transform 0.3s";
      row.style.opacity = "0";
      row.style.transform = "translateX(20px)";
      setTimeout(() => {
        removeFromCart(item.name);
        renderCart();
      }, 300);
    });

    container.appendChild(row);
  });

  updateAllBadges();
}

// ── SINGLE BOOT ───────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", async () => {
  ensureBadges();
  updateAllBadges();
  initOrdersNav();

  // Don't inject cart drawer on the account/login page
  const isAccountPage = window.location.pathname
    .toLowerCase()
    .includes("account");
  if (!isAccountPage) {
    injectCartDrawer(); // ← cart slide-in drawer
  }

  // Wire pages synchronously — no waiting
  wireHomePage();
  wireShopPage();
  wireProductPage();

  if (document.getElementById("cartItems")) renderCart();

  document.querySelectorAll("[data-logout]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      logoutUser();
    });
  });

  // DB sync happens in background AFTER UI is live
  if (isLoggedIn()) loadCartFromDB();
});

// ── HELPERS ───────────────────────────────────────────────────
function parsePHP(str) {
  if (!str) return 0;
  return (
    Math.round(parseFloat(str.replace(/[^\d.,]/g, "").replace(/,/g, ""))) || 0
  );
}

// ── CART DRAWER ───────────────────────────────────────────────
function injectCartDrawer() {
  if (document.getElementById("cartDrawer")) return; // already injected

  // Overlay
  const overlay = document.createElement("div");
  overlay.className = "cart-drawer-overlay";
  overlay.id = "cartDrawerOverlay";
  overlay.addEventListener("click", closeCartDrawer);

  // Drawer shell
  const drawer = document.createElement("div");
  drawer.className = "cart-drawer";
  drawer.id = "cartDrawer";
  drawer.innerHTML = `
    <div class="cart-drawer-header">
      <h3 id="cartDrawerTitle">Cart</h3>
      <button class="cart-drawer-close" id="cartDrawerClose" aria-label="Close cart">
        <i class="fa-solid fa-xmark"></i>
      </button>
    </div>
    <div class="cart-drawer-items" id="cartDrawerItems"></div>
    <div class="cart-drawer-empty" id="cartDrawerEmpty" style="display:none;">
      <i class="fa-regular fa-heart"></i>
      <p>Your cart is empty</p>
      <a href="Shop.html" onclick="closeCartDrawer()">Continue Shopping</a>
    </div>
    <div class="cart-drawer-footer" id="cartDrawerFooter" style="display:none;">
      <div class="cart-drawer-subtotal">
        <span class="cart-drawer-subtotal-label" id="cartDrawerSubLabel">Subtotal</span>
        <span class="cart-drawer-subtotal-amt" id="cartDrawerSubAmt">₱0.00</span>
      </div>
      <button class="cart-drawer-checkout" onclick="window.location.href='checkout.html'">
        Proceed to Checkout
      </button>
      <p class="cart-drawer-note">Taxes and delivery calculated at checkout</p>
    </div>`;

  document.body.appendChild(overlay);
  document.body.appendChild(drawer);

  document
    .getElementById("cartDrawerClose")
    .addEventListener("click", closeCartDrawer);

  // Intercept ALL bag-icon clicks to open drawer instead of navigating
  document.querySelectorAll(".bag-icon").forEach((link) => {
    link.addEventListener("click", (e) => {
      // Only intercept on non-cart pages (cart page keeps its own layout)
      if (window.location.pathname.toLowerCase().includes("cart.html")) return;
      e.preventDefault();
      openCartDrawer();
    });
  });

  // Also intercept toast "View Cart →" links dynamically
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href="Cart.html"]');
    if (a && !window.location.pathname.toLowerCase().includes("cart.html")) {
      e.preventDefault();
      openCartDrawer();
    }
  });

  renderCartDrawer();
}

function openCartDrawer() {
  renderCartDrawer();
  document.getElementById("cartDrawerOverlay")?.classList.add("open");
  document.getElementById("cartDrawer")?.classList.add("open");
  document.body.style.overflow = "hidden";
}

function closeCartDrawer() {
  document.getElementById("cartDrawerOverlay")?.classList.remove("open");
  document.getElementById("cartDrawer")?.classList.remove("open");
  document.body.style.overflow = "";
}

function renderCartDrawer() {
  const cart = getCart();
  const itemsEl = document.getElementById("cartDrawerItems");
  const emptyEl = document.getElementById("cartDrawerEmpty");
  const footerEl = document.getElementById("cartDrawerFooter");
  const titleEl = document.getElementById("cartDrawerTitle");
  const subLbl = document.getElementById("cartDrawerSubLabel");
  const subAmt = document.getElementById("cartDrawerSubAmt");
  if (!itemsEl) return;

  itemsEl.innerHTML = "";

  if (cart.length === 0) {
    if (emptyEl) emptyEl.style.display = "flex";
    if (footerEl) footerEl.style.display = "none";
    if (titleEl) titleEl.textContent = "Cart (0)";
    return;
  }

  const totalQty = cart.reduce((s, i) => s + i.qty, 0);
  const totalPrice = cart.reduce((s, i) => s + i.price * i.qty, 0);

  if (emptyEl) emptyEl.style.display = "none";
  if (footerEl) footerEl.style.display = "block";
  if (titleEl) titleEl.textContent = `Cart (${totalQty})`;
  if (subLbl)
    subLbl.textContent = `Subtotal (${totalQty} item${totalQty !== 1 ? "s" : ""})`;
  if (subAmt)
    subAmt.textContent = "₱" + totalPrice.toLocaleString("en-PH") + ".00";

  cart.forEach((item) => {
    const stockMax = typeof getStock === "function" ? getStock(item.name) : 99;
    const dropdownMax = Math.max(item.qty, stockMax, 10);
    let opts = "";
    for (let n = 1; n <= dropdownMax; n++) {
      opts += `<option value="${n}"${item.qty === n ? " selected" : ""}>${n}</option>`;
    }

    const row = document.createElement("div");
    row.className = "cart-drawer-item";
    row.dataset.name = item.name;
    row.innerHTML = `
      <div class="cart-drawer-item-img">
        <img src="${item.img}" alt="${item.name}" onerror="this.parentElement.style.background='#e6e4de';this.style.display='none'" />
      </div>
      <div class="cart-drawer-item-info">
        <h5>${item.name}</h5>
        <p class="cart-drawer-item-variant">Fresh Bouquet</p>
        <p class="cart-drawer-item-price">₱${item.price.toLocaleString("en-PH")}.00</p>
      </div>
      <div class="cart-drawer-item-controls">
        <div class="cart-drawer-qty-wrap">
          <select class="cart-drawer-qty">${opts}</select>
        </div>
        <button class="cart-drawer-remove">Remove</button>
      </div>`;

    row.querySelector(".cart-drawer-qty").addEventListener("change", (e) => {
      updateQty(item.name, parseInt(e.target.value));
      renderCartDrawer();
    });
    row.querySelector(".cart-drawer-remove").addEventListener("click", () => {
      row.style.transition = "opacity 0.25s, transform 0.25s";
      row.style.opacity = "0";
      row.style.transform = "translateX(20px)";
      setTimeout(() => {
        removeFromCart(item.name);
        renderCartDrawer();
      }, 250);
    });

    itemsEl.appendChild(row);
  });
}

// Patch saveCart so the drawer re-renders whenever cart changes
const _origSaveCartForDrawer = saveCart;
saveCart = function (cart) {
  _origSaveCartForDrawer(cart);
  renderCartDrawer();
};
// Called once on boot to inject the orders icon + account dropdown
// into every page that has .header-icons
function initOrdersNav() {
  const headerIcons = document.querySelector(".header-icons");
  if (!headerIcons) return;

  // Wrap account icon in a dropdown
  const accountLink = headerIcons.querySelector(".account-icon");
  if (
    accountLink &&
    !accountLink.parentElement.classList.contains("account-dropdown-wrap")
  ) {
    const wrap = document.createElement("div");
    wrap.className = "account-dropdown-wrap";
    wrap.style.cssText = "position:relative;display:inline-block;";

    const menu = document.createElement("div");
    menu.className = "account-dropdown-menu";
    menu.style.cssText = `
      position:absolute;top:calc(100% + 12px);right:0;
      background:#1a1a1a;border-radius:10px;
      padding:8px 0;min-width:170px;z-index:9999;
      opacity:0;visibility:hidden;transform:translateY(-6px);
      transition:all 0.2s ease;box-shadow:0 8px 30px rgba(0,0,0,0.2);
      font-family:'Jost',sans-serif;
    `;
    menu.innerHTML = `
      <a href="Account.html" style="display:flex;align-items:center;gap:10px;padding:11px 18px;color:#fcfbf7;text-decoration:none;font-size:13px;font-weight:300;letter-spacing:0.5px;transition:background 0.15s;">
        <i class="fa-solid fa-user" style="font-size:12px;width:14px;"></i> My Account
      </a>
      <a href="orders.html" style="display:flex;align-items:center;gap:10px;padding:11px 18px;color:#fcfbf7;text-decoration:none;font-size:13px;font-weight:300;letter-spacing:0.5px;transition:background 0.15s;">
        <i class="fa-solid fa-box" style="font-size:12px;width:14px;"></i> My Orders
      </a>
      <div style="height:1px;background:rgba(255,255,255,0.1);margin:4px 0;"></div>
      <a href="#" data-logout style="display:flex;align-items:center;gap:10px;padding:11px 18px;color:#ff7070;text-decoration:none;font-size:13px;font-weight:300;letter-spacing:0.5px;transition:background 0.15s;" id="navLogoutBtn">
        <i class="fa-solid fa-arrow-right-from-bracket" style="font-size:12px;width:14px;"></i> Sign Out
      </a>
    `;

    // Hover effects on menu items
    menu.querySelectorAll("a:not([data-logout])").forEach((a) => {
      a.addEventListener(
        "mouseenter",
        () => (a.style.background = "rgba(255,255,255,0.08)"),
      );
      a.addEventListener("mouseleave", () => (a.style.background = ""));
    });

    accountLink.parentNode.insertBefore(wrap, accountLink);
    wrap.appendChild(accountLink);
    wrap.appendChild(menu);

    // Toggle on click
    accountLink.addEventListener("click", (e) => {
      e.preventDefault();
      const open = menu.style.opacity === "1";
      menu.style.opacity = open ? "0" : "1";
      menu.style.visibility = open ? "hidden" : "visible";
      menu.style.transform = open ? "translateY(-6px)" : "translateY(0)";
    });

    // Close on outside click
    document.addEventListener("click", (e) => {
      if (!wrap.contains(e.target)) {
        menu.style.opacity = "0";
        menu.style.visibility = "hidden";
        menu.style.transform = "translateY(-6px)";
      }
    });

    // Hide sign out if not logged in; show if logged in
    updateAccountDropdown();
  }

  updateOrdersBadge();
}

function updateAccountDropdown() {
  const logoutBtn = document.getElementById("navLogoutBtn");
  if (!logoutBtn) return;
  const loggedIn = isLoggedIn();
  logoutBtn.style.display = loggedIn ? "flex" : "none";
  // Rewire logout
  logoutBtn.addEventListener("click", (e) => {
    e.preventDefault();
    logoutUser();
  });
}

function updateOrdersBadge() {
  try {
    const orders = JSON.parse(localStorage.getItem("fleur_orders") || "[]");
    // Count active (non-delivered) orders
    const active = orders.filter((o) => o.status !== "Delivered").length;
    document.querySelectorAll(".orders-badge").forEach((badge) => {
      badge.textContent = active;
      badge.style.display = active > 0 ? "flex" : "none";
    });
  } catch (e) {}
}

// Patch updateAllBadges to keep cart counts up to date
const _origUpdateAllBadges = updateAllBadges;
window.updateAllBadges = function () {
  _origUpdateAllBadges();
};
