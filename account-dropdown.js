// ── SHARED ACCOUNT DROPDOWN (include after fleur-data.js & cart.js) ──────
(function () {
  const STATUS_CLASS = {
    'Order Placed':         'placed',
    'Payment Confirmed':    'confirmed',
    'Preparing Your Bouquet':'preparing',
    'Out for Delivery':     'delivery',
    'Delivered':            'delivered',
  };
  const STATUS_SHORT = {
    'Order Placed':         'Placed',
    'Payment Confirmed':    'Confirmed',
    'Preparing Your Bouquet':'Preparing',
    'Out for Delivery':     'Delivery',
    'Delivered':            'Delivered',
  };

  function buildPanel(user) {
    const panel = document.getElementById('accountDropdownPanel');
    const btn   = document.getElementById('accountDropdownBtn');
    if (!panel) return;

    if (!user || !user.name) {
      panel.innerHTML = `
        <div class="adp-guest-head">
          <p>Sign in to view your orders &amp; account.</p>
          <a href="Account.html" class="adp-login-btn">Log In / Sign Up</a>
        </div>`;
      if (btn) btn.setAttribute('href', 'Account.html');
      return;
    }

    if (btn) btn.setAttribute('href', '#');

    const orders = (typeof getOrders === 'function' ? getOrders() : []).slice(0, 4);
    let ordersHtml = '';
    if (orders.length) {
      ordersHtml = orders.map(o => {
        const first = o.items && o.items[0];
        const imgSrc = first ? first.img : '';
        const label  = first ? first.name : ('Order #' + o.id);
        const extra  = o.items && o.items.length > 1 ? ` +${o.items.length - 1} more` : '';
        const sc     = STATUS_CLASS[o.status] || 'placed';
        const sh     = STATUS_SHORT[o.status] || o.status;
        return `<div class="adp-order-item">
          <div class="adp-order-thumb">
            <img src="${imgSrc}" alt="" onerror="this.style.display='none'"/>
          </div>
          <div class="adp-order-info">
            <div class="adp-order-info-name">${label}${extra}</div>
            <div class="adp-order-info-meta">#${o.id}</div>
          </div>
          <span class="adp-order-status ${sc}">${sh}</span>
        </div>`;
      }).join('');
    } else {
      ordersHtml = '<div class="adp-empty-orders">No orders yet.</div>';
    }

    panel.innerHTML = `
      <div class="adp-user-head">
        <div class="adp-user-name">${user.name}</div>
        <div class="adp-user-email">${user.email}</div>
      </div>
      <div class="adp-orders-section">
        <div class="adp-orders-title">Your Orders</div>
        ${ordersHtml}
      </div>
      ${orders.length ? '<a href="orders.html" class="adp-view-all">View all orders <i class="fa-solid fa-arrow-right" style="font-size:10px;"></i></a>' : ''}
      ${(typeof isAdminUser === 'function' && isAdminUser()) ? '<a href="admin.html" class="adp-view-all" style="color:#8a7e6e;border-top:1px solid #eae8e2;margin-top:4px;padding-top:10px;"><i class="fa-solid fa-shield-halved" style="font-size:10px;margin-right:4px;"></i> Admin Dashboard</a>' : ''}
      <div class="adp-logout-row">
        <button class="adp-logout-btn" onclick="fleurLogout()">Log Out</button>
      </div>`;
  }

  window.fleurLogout = function () {
    localStorage.removeItem('fleur_user');
    sessionStorage.removeItem('fleur_user');
    localStorage.removeItem('fleurCart');
    localStorage.removeItem('fleur_jwt');   // clear JWT
    fetch('http://localhost/fleur_haven/api/logout.php').catch(() => {});
    window.location.reload();
  };

  function initDropdown() {
    let user = null;
    try { user = JSON.parse(localStorage.getItem('fleur_user')); } catch (e) {}

    buildPanel(user);

    const wrap  = document.getElementById('accountDropdownWrap');
    const panel = document.getElementById('accountDropdownPanel');
    const btn   = document.getElementById('accountDropdownBtn');
    if (!wrap || !panel || !btn) return;

    btn.addEventListener('click', function (e) {
      const loggedIn = (() => {
        try { const u = JSON.parse(localStorage.getItem('fleur_user')); return !!(u && u.name); }
        catch (x) { return false; }
      })();
      if (!loggedIn) {
        // Save current page so we can return after login
        sessionStorage.setItem('fleur_returnTo', window.location.href);
        return; // let href navigate to Account.html
      }
      e.preventDefault();
      panel.classList.toggle('open');
    });

    document.addEventListener('click', function (e) {
      if (!wrap.contains(e.target)) panel.classList.remove('open');
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDropdown);
  } else {
    initDropdown();
  }
})();
