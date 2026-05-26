/**
 * fleur-auth.js — Fleur Haven Authentication Utilities
 *
 * Provides:
 *   fleurGetToken()            → string | null   (JWT from localStorage)
 *   fleurGetUser()             → object | null   (user from localStorage)
 *   fleurAuthHeaders()         → Headers          (with Authorization: Bearer)
 *   fleurFetch(url, options)   → Promise<Response> (JWT-aware fetch wrapper)
 *   fleurVerifyToken()         → Promise<object|null> (server-side verify)
 *   fleurAutoRefreshGuard()    → void (redirect to login if token expired/absent)
 *
 * Include this before any page-specific scripts that call the API.
 */

// ── Token helpers ─────────────────────────────────────────────────────────────
function fleurGetToken() {
  return localStorage.getItem('fleur_jwt') || null;
}

function fleurGetUser() {
  try {
    return JSON.parse(localStorage.getItem('fleur_user') || 'null');
  } catch { return null; }
}

/** Returns Headers with Authorization: Bearer <token> if a token is stored */
function fleurAuthHeaders(extra = {}) {
  const headers = new Headers(extra);
  const token = fleurGetToken();
  if (token) headers.set('Authorization', 'Bearer ' + token);
  return headers;
}

/**
 * Drop-in replacement for fetch() that automatically attaches the JWT.
 * Usage:  fleurFetch('/fleur_haven/api/cart.php', { method: 'POST', body: fd })
 */
async function fleurFetch(url, options = {}) {
  const headers = fleurAuthHeaders(options.headers || {});
  return fetch(url, {
    credentials: 'same-origin',   // also sends HttpOnly JWT cookie
    ...options,
    headers,
  });
}

/**
 * Verify the stored token server-side via /api/me.php.
 * Returns the user object if valid, null otherwise.
 */
async function fleurVerifyToken() {
  const token = fleurGetToken();
  if (!token) return null;
  try {
    const res  = await fleurFetch('/fleur_haven/api/me.php');
    const data = await res.json();
    if (data.success) return data.user;
    // Token rejected — clean up
    localStorage.removeItem('fleur_jwt');
    localStorage.removeItem('fleur_user');
    return null;
  } catch {
    return null;
  }
}

/**
 * Call on protected pages to ensure the user is authenticated.
 * If not, redirects to account.html (preserving the return URL).
 *
 * Usage (at the top of a protected page's script):
 *   fleurAutoRefreshGuard();          // async check, non-blocking
 *   await fleurAutoRefreshGuard();    // awaited check, blocks render
 */
async function fleurAutoRefreshGuard(redirectTo = 'account.html') {
  const user = fleurGetUser();
  if (!user) {
    sessionStorage.setItem('fleur_returnTo', window.location.href);
    window.location.href = redirectTo;
    return null;
  }

  // Optionally do a server-side verify (uncomment if you want strict checking):
  // const verified = await fleurVerifyToken();
  // if (!verified) {
  //   sessionStorage.setItem('fleur_returnTo', window.location.href);
  //   window.location.href = redirectTo;
  //   return null;
  // }

  return user;
}

/**
 * Decode the JWT payload locally (no verification — for UI display only).
 * Returns the payload object or null.
 */
function fleurDecodeToken() {
  const token = fleurGetToken();
  if (!token) return null;
  try {
    const b64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(b64));
  } catch { return null; }
}

/**
 * Returns true if the stored token is expired (client-side check only).
 */
function fleurTokenExpired() {
  const payload = fleurDecodeToken();
  if (!payload || !payload.exp) return true;
  return Date.now() / 1000 > payload.exp;
}
