/**
 * ELORA — Account Interface (Login / Sign Up Prototype)
 */
import { isValidEmail, setFieldError, clearFormErrors } from './validation.js';
import { getDemoUser, setDemoUser, clearDemoUser, getDemoOrders } from './storage.js';
import { formatPKR } from './products.js';
import { escapeHtml } from './main.js';

function renderAuthState() {
  const user = getDemoUser();
  const authCard = document.getElementById('auth-forms-card');
  const profileCard = document.getElementById('auth-profile-card');
  if (!authCard || !profileCard) return;

  if (!user) {
    authCard.hidden = false;
    profileCard.hidden = true;
    return;
  }

  authCard.hidden = true;
  profileCard.hidden = false;
  const orders = getDemoOrders();

  profileCard.innerHTML = `
    <span class="kicker">Prototype Account Active</span>
    <h2 style="font-size:1.85rem; margin-bottom:0.35rem;">Welcome, ${escapeHtml(user.name)}</h2>
    <p style="color:var(--text-muted); font-size:0.9rem; margin-bottom:var(--space-6);">${escapeHtml(user.email)}</p>
    <div class="prototype-notice">
      Demonstration profile stored locally in your browser. No real server authentication is performed.
    </div>
    <h3 style="font-size:1.15rem; margin-bottom:var(--space-3);">Recent Prototype Orders</h3>
    ${
      orders.length === 0
        ? '<p style="font-size:0.88rem; color:var(--text-muted); margin-bottom:var(--space-6);">No orders placed in this browser session yet.</p>'
        : `<div style="display:flex; flex-direction:column; gap:0.65rem; margin-bottom:var(--space-6);">
            ${orders
              .map(
                (o) => `
              <div style="border:1px solid var(--border-hairline); padding:0.75rem 1rem; font-size:0.85rem; display:flex; justify-content:space-between; gap:1rem;">
                <div>
                  <strong>${escapeHtml(o.reference)}</strong> &middot; ${escapeHtml(o.date)}
                  <div style="color:var(--text-muted);">${o.itemCount} item(s) &middot; ${escapeHtml(o.paymentMethod)}</div>
                </div>
                <div class="tabular-nums" style="font-weight:500;">${formatPKR(o.total)}</div>
              </div>
            `
              )
              .join('')}
          </div>`
    }
    <div style="display:flex; gap:0.75rem; flex-wrap:wrap;">
      <a href="./wishlist.html" class="btn btn-secondary btn-sm">View Wishlist</a>
      <button type="button" class="btn btn-primary btn-sm" id="demo-signout-btn">Sign Out</button>
    </div>
  `;

  document.getElementById('demo-signout-btn')?.addEventListener('click', () => {
    clearDemoUser();
    renderAuthState();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  renderAuthState();

  const tabLogin = document.getElementById('tab-login');
  const tabSignup = document.getElementById('tab-signup');
  const loginForm = document.getElementById('login-form');
  const signupForm = document.getElementById('signup-form');

  const switchTab = (mode) => {
    const isLogin = mode === 'login';
    tabLogin?.classList.toggle('is-active', isLogin);
    tabSignup?.classList.toggle('is-active', !isLogin);
    if (loginForm) loginForm.hidden = !isLogin;
    if (signupForm) signupForm.hidden = isLogin;
  };

  tabLogin?.addEventListener('click', () => switchTab('login'));
  tabSignup?.addEventListener('click', () => switchTab('signup'));

  // Password visibility toggles
  document.querySelectorAll('[data-toggle-password]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-toggle-password');
      const input = document.getElementById(targetId);
      if (!input) return;
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      btn.textContent = show ? 'Hide' : 'Show';
    });
  });

  loginForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    clearFormErrors(loginForm);
    const emailEl = document.getElementById('login-email');
    const passEl = document.getElementById('login-password');
    let valid = true;

    if (!isValidEmail(emailEl.value)) {
      setFieldError(emailEl, 'Please enter a valid email address.');
      valid = false;
    }
    if (!passEl.value || passEl.value.length < 6) {
      setFieldError(passEl, 'Password must be at least 6 characters.');
      valid = false;
    }
    if (!valid) return;

    const derivedName = emailEl.value.split('@')[0].replace(/[._-]/g, ' ');
    setDemoUser({
      name: derivedName.charAt(0).toUpperCase() + derivedName.slice(1),
      email: emailEl.value.trim(),
    });
    renderAuthState();
  });

  signupForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    clearFormErrors(signupForm);
    const nameEl = document.getElementById('signup-name');
    const emailEl = document.getElementById('signup-email');
    const passEl = document.getElementById('signup-password');
    const confirmEl = document.getElementById('signup-confirm');
    let valid = true;

    if (!nameEl.value.trim() || nameEl.value.trim().length < 2) {
      setFieldError(nameEl, 'Please enter your full name.');
      valid = false;
    }
    if (!isValidEmail(emailEl.value)) {
      setFieldError(emailEl, 'Please enter a valid email address.');
      valid = false;
    }
    if (!passEl.value || passEl.value.length < 6) {
      setFieldError(passEl, 'Password must be at least 6 characters.');
      valid = false;
    }
    if (confirmEl.value !== passEl.value) {
      setFieldError(confirmEl, 'Passwords do not match.');
      valid = false;
    }
    if (!valid) return;

    setDemoUser({
      name: nameEl.value.trim(),
      email: emailEl.value.trim(),
    });
    renderAuthState();
  });
});
