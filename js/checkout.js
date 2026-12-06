/**
 * ELORA — Checkout Page Controller (Front-End Academic Prototype)
 */
import { PRODUCTS, formatPKR, getProductById } from './products.js';
import {
  getCart,
  calculateBagTotals,
  clearCart,
  saveDemoOrder,
  getDemoUser,
} from './storage.js';
import {
  isValidEmail,
  isValidPhone,
  isValidPostal,
  setFieldError,
  clearFormErrors,
} from './validation.js';
import { escapeHtml, updateHeaderCounts } from './main.js';

function renderOrderSummary() {
  const summaryEl = document.getElementById('checkout-summary-box');
  const formWrap = document.getElementById('checkout-layout');
  const emptyWrap = document.getElementById('checkout-empty');
  const cart = getCart().filter((i) => getProductById(i.productId));

  if (cart.length === 0) {
    if (formWrap) formWrap.hidden = true;
    if (emptyWrap) emptyWrap.hidden = false;
    return null;
  }

  if (formWrap) formWrap.hidden = false;
  if (emptyWrap) emptyWrap.hidden = true;

  const totals = calculateBagTotals(cart, PRODUCTS);

  if (summaryEl) {
    summaryEl.innerHTML = `
      <h2 style="font-size:1.45rem; margin-bottom:var(--space-4);">Order Summary</h2>
      <div style="display:flex; flex-direction:column; gap:0.85rem; padding-bottom:var(--space-4); border-bottom:1px solid var(--border-hairline); margin-bottom:var(--space-4);">
        ${cart
          .map((item) => {
            const p = getProductById(item.productId);
            return `
            <div style="display:flex; justify-content:space-between; gap:0.75rem; font-size:0.88rem;">
              <div>
                <div style="font-weight:500;">${escapeHtml(p.name)}</div>
                <div style="font-size:0.78rem; color:var(--text-muted);">
                  Size ${escapeHtml(item.size)} &middot; ${escapeHtml(item.color)} &middot; Qty ${item.quantity}
                </div>
              </div>
              <div class="tabular-nums" style="white-space:nowrap;">${formatPKR(p.price * item.quantity)}</div>
            </div>
          `;
          })
          .join('')}
      </div>
      <div class="summary-row">
        <span>Subtotal</span>
        <span class="tabular-nums">${formatPKR(totals.subtotal)}</span>
      </div>
      <div class="summary-row">
        <span>Shipping</span>
        <span class="tabular-nums">${totals.shipping === 0 ? 'Complimentary' : formatPKR(totals.shipping)}</span>
      </div>
      <div class="summary-row summary-total">
        <span>Total</span>
        <span class="tabular-nums">${formatPKR(totals.total)}</span>
      </div>
    `;
  }

  return { cart, totals };
}

document.addEventListener('DOMContentLoaded', () => {
  const snapshot = renderOrderSummary();
  if (!snapshot) return;

  // Pre-fill demo user info if logged in
  const demoUser = getDemoUser();
  if (demoUser) {
    const nameInput = document.getElementById('co-name');
    const emailInput = document.getElementById('co-email');
    if (nameInput && !nameInput.value) nameInput.value = demoUser.name || '';
    if (emailInput && !emailInput.value) emailInput.value = demoUser.email || '';
  }

  // Payment method selection UI
  const paymentRadios = document.querySelectorAll('input[name="paymentMethod"]');
  const bankInfoBox = document.getElementById('bank-transfer-info');

  paymentRadios.forEach((radio) => {
    radio.addEventListener('change', () => {
      document.querySelectorAll('.payment-option').forEach((card) => {
        card.classList.toggle('is-selected', card.contains(radio) && radio.checked);
      });
      if (bankInfoBox) {
        bankInfoBox.hidden = radio.value !== 'bank' || !radio.checked;
      }
    });
  });

  const form = document.getElementById('checkout-form');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    clearFormErrors(form);

    const nameEl = document.getElementById('co-name');
    const emailEl = document.getElementById('co-email');
    const phoneEl = document.getElementById('co-phone');
    const addressEl = document.getElementById('co-address');
    const cityEl = document.getElementById('co-city');
    const postalEl = document.getElementById('co-postal');

    let valid = true;
    if (!nameEl.value.trim() || nameEl.value.trim().length < 2) {
      setFieldError(nameEl, 'Please enter your full name.');
      valid = false;
    }
    if (!isValidEmail(emailEl.value)) {
      setFieldError(emailEl, 'Please enter a valid email address.');
      valid = false;
    }
    if (!isValidPhone(phoneEl.value)) {
      setFieldError(phoneEl, 'Please enter a valid contact phone number (10–15 digits).');
      valid = false;
    }
    if (!addressEl.value.trim() || addressEl.value.trim().length < 5) {
      setFieldError(addressEl, 'Please enter your complete street address.');
      valid = false;
    }
    if (!cityEl.value.trim()) {
      setFieldError(cityEl, 'Please enter your city.');
      valid = false;
    }
    if (!isValidPostal(postalEl.value)) {
      setFieldError(postalEl, 'Please enter a valid postal code.');
      valid = false;
    }

    if (!valid) return;

    const latestCart = getCart().filter((i) => getProductById(i.productId));
    const latestTotals = calculateBagTotals(latestCart, PRODUCTS);
    const paymentMethod = form.querySelector('input[name="paymentMethod"]:checked')?.value || 'cod';
    const orderRef = `ELR-${Math.floor(100000 + Math.random() * 900000)}`;

    const orderRecord = {
      reference: orderRef,
      date: new Date().toLocaleDateString('en-PK', { year: 'numeric', month: 'short', day: 'numeric' }),
      customer: nameEl.value.trim(),
      email: emailEl.value.trim(),
      city: cityEl.value.trim(),
      paymentMethod: paymentMethod === 'cod' ? 'Cash on Delivery' : 'Bank Transfer (Display Preview)',
      total: latestTotals.total,
      itemCount: latestCart.reduce((s, i) => s + i.quantity, 0),
    };

    saveDemoOrder(orderRecord);
    clearCart();
    updateHeaderCounts();

    const layout = document.getElementById('checkout-layout');
    const confirmation = document.getElementById('checkout-confirmation');
    if (layout) layout.hidden = true;
    if (confirmation) {
      confirmation.hidden = false;
      confirmation.innerHTML = `
        <div class="empty-state" style="max-width:680px; margin-inline:auto; text-align:left; padding:var(--space-10);">
          <span class="kicker">Simulated Order Confirmation</span>
          <h2 class="section-title" style="margin-bottom:var(--space-3);">Thank you, ${escapeHtml(orderRecord.customer)}.</h2>
          <p style="margin-inline:0; max-width:none; margin-bottom:var(--space-6);">
            Your prototype order reference is <strong class="tabular-nums">${escapeHtml(orderRef)}</strong>.
            No real payment or shipment has been initiated in this academic front-end demonstration.
          </p>
          <div style="border-top:1px solid var(--border-hairline); border-bottom:1px solid var(--border-hairline); padding-block:var(--space-4); margin-bottom:var(--space-6); display:grid; gap:0.5rem; font-size:0.9rem;">
            <div><strong>Confirmation Email:</strong> ${escapeHtml(orderRecord.email)}</div>
            <div><strong>Shipping Destination:</strong> ${escapeHtml(addressEl.value.trim())}, ${escapeHtml(orderRecord.city)}</div>
            <div><strong>Payment Selection:</strong> ${escapeHtml(orderRecord.paymentMethod)}</div>
            <div><strong>Order Total:</strong> <span class="tabular-nums">${formatPKR(orderRecord.total)}</span></div>
          </div>
          <div style="display:flex; gap:var(--space-3); flex-wrap:wrap;">
            <a href="./shop.html" class="btn btn-primary">Continue Exploring</a>
            <a href="./index.html" class="btn btn-secondary">Return Home</a>
          </div>
        </div>
      `;
      confirmation.scrollIntoView({ behavior: 'smooth' });
    }
  });
});
