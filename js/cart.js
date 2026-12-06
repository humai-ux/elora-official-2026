/**
 * ELORA — Shopping Bag Page Controller
 */
import { PRODUCTS, formatPKR, getProductById } from './products.js';
import {
  getCart,
  updateCartItemQty,
  removeCartItem,
  calculateBagTotals,
  FREE_SHIPPING_THRESHOLD,
} from './storage.js';
import { escapeHtml, showToast, updateHeaderCounts } from './main.js';

function renderCart() {
  const container = document.getElementById('cart-container');
  if (!container) return;

  const cart = getCart();
  const validItems = cart.filter((item) => getProductById(item.productId));

  if (validItems.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <h3>Your Shopping Bag is Empty</h3>
        <p>Discover timeless silhouettes in our latest collection or let the ELORA Style Studio curate a look for you.</p>
        <div style="display:flex; justify-content:center; gap:0.75rem; flex-wrap:wrap;">
          <a href="./shop.html" class="btn btn-primary">Continue Shopping</a>
          <a href="./style-studio.html" class="btn btn-secondary">Explore Style Studio</a>
        </div>
      </div>
    `;
    updateHeaderCounts();
    return;
  }

  const { subtotal, shipping, total } = calculateBagTotals(validItems, PRODUCTS);
  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  container.innerHTML = `
    <div class="split-summary-layout">
      <div>
        <div style="padding-bottom:var(--space-3); border-bottom:1px solid var(--border-hairline); display:flex; justify-content:space-between; align-items:center;">
          <span class="kicker" style="margin:0;">Bag Items (${validItems.reduce((s, i) => s + i.quantity, 0)})</span>
          <a href="./shop.html" class="btn-link" style="font-size:0.72rem;">Continue Shopping</a>
        </div>

        ${validItems
          .map((item, idx) => {
            const p = getProductById(item.productId);
            return `
            <article class="cart-item">
              <a href="./product.html?id=${encodeURIComponent(p.id)}">
                <img
                  src="${escapeHtml(p.images[0])}"
                  alt="${escapeHtml(p.name)}"
                  class="cart-item-img"
                  referrerpolicy="no-referrer"
                  onerror="this.style.display='none'"
                />
              </a>
              <div class="cart-item-body">
                <div style="display:flex; justify-content:space-between; gap:1rem; align-items:flex-start;">
                  <div>
                    <h3 style="font-size:1.1rem; line-height:1.25;">
                      <a href="./product.html?id=${encodeURIComponent(p.id)}">${escapeHtml(p.name)}</a>
                    </h3>
                    <div style="font-size:0.82rem; color:var(--text-muted); margin-top:0.2rem;">
                      Size: <strong>${escapeHtml(item.size)}</strong> &middot; Color: <strong>${escapeHtml(item.color)}</strong>
                    </div>
                  </div>
                  <div class="tabular-nums" style="font-weight:500; white-space:nowrap;">
                    ${formatPKR(p.price * item.quantity)}
                  </div>
                </div>

                <div style="display:flex; justify-content:space-between; align-items:center; margin-top:0.5rem; flex-wrap:wrap; gap:0.75rem;">
                  <div class="qty-stepper" style="height:36px;">
                    <button type="button" data-qty-minus="${idx}" aria-label="Decrease quantity">&minus;</button>
                    <span>${item.quantity}</span>
                    <button type="button" data-qty-plus="${idx}" aria-label="Increase quantity">+</button>
                  </div>
                  <button type="button" class="btn-link" style="font-size:0.7rem; color:var(--text-muted); border-color:var(--border-strong);" data-remove-item="${idx}">
                    Remove
                  </button>
                </div>
              </div>
            </article>
          `;
          })
          .join('')}
      </div>

      <aside class="summary-card summary-card-sticky" aria-label="Bag Summary">
        <h2 style="font-size:1.45rem; margin-bottom:var(--space-4);">Order Summary</h2>
        <div class="prototype-notice" style="margin-bottom:var(--space-4);">
          ${
            remainingForFree === 0
              ? 'Your order qualifies for complimentary nationwide shipping.'
              : `Add ${formatPKR(remainingForFree)} more to enjoy complimentary shipping.`
          }
        </div>
        <div class="summary-row">
          <span>Subtotal</span>
          <span class="tabular-nums">${formatPKR(subtotal)}</span>
        </div>
        <div class="summary-row">
          <span>Shipping</span>
          <span class="tabular-nums">${shipping === 0 ? 'Complimentary' : formatPKR(shipping)}</span>
        </div>
        <div class="summary-row summary-total">
          <span>Estimated Total</span>
          <span class="tabular-nums">${formatPKR(total)}</span>
        </div>
        <div style="display:flex; flex-direction:column; gap:0.75rem; margin-top:var(--space-6);">
          <a href="./checkout.html" class="btn btn-primary btn-full">Proceed to Checkout</a>
          <a href="./shop.html" class="btn btn-secondary btn-full">Continue Shopping</a>
        </div>
      </aside>
    </div>
  `;

  updateHeaderCounts();
}

document.addEventListener('DOMContentLoaded', () => {
  renderCart();

  document.getElementById('cart-container')?.addEventListener('click', (e) => {
    const minus = e.target.closest('[data-qty-minus]');
    if (minus) {
      updateCartItemQty(Number(minus.getAttribute('data-qty-minus')), -1);
      renderCart();
      return;
    }

    const plus = e.target.closest('[data-qty-plus]');
    if (plus) {
      updateCartItemQty(Number(plus.getAttribute('data-qty-plus')), 1);
      renderCart();
      return;
    }

    const remove = e.target.closest('[data-remove-item]');
    if (remove) {
      removeCartItem(Number(remove.getAttribute('data-remove-item')));
      showToast('Item removed from your shopping bag');
      renderCart();
    }
  });
});
