/**
 * ELORA — Product Details Page Controller
 */
import { PRODUCTS, formatPKR, getProductById } from './products.js';
import {
  addToCart,
  isInWishlist,
  toggleWishlist,
  addRecentlyViewed,
  getRecentlyViewed,
} from './storage.js';
import { renderProductCard, escapeHtml, showToast, updateHeaderCounts } from './main.js';

let selectedSize = null;
let selectedColor = null;
let quantity = 1;

document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const productId = params.get('id') || PRODUCTS[0].id;
  const product = getProductById(productId) || PRODUCTS[0];

  selectedColor = product.colors[0].name;
  addRecentlyViewed(product.id);

  document.title = `${product.name} — ELORA`;
  const breadcrumbName = document.getElementById('pdp-breadcrumb-name');
  if (breadcrumbName) breadcrumbName.textContent = product.name;

  const container = document.getElementById('pdp-container');
  if (container) {
    const wishActive = isInWishlist(product.id);
    container.innerHTML = `
      <div class="pdp-gallery">
        <div class="pdp-main-img">
          <img
            id="pdp-main-photo"
            src="${escapeHtml(product.images[0])}"
            alt="${escapeHtml(product.name)}"
            referrerpolicy="no-referrer"
            onerror="window.eloraImgFallback && window.eloraImgFallback(this, '${escapeHtml(product.name)}')"
          />
        </div>
        ${
          product.images.length > 1
            ? `<div class="pdp-thumbs">
                ${product.images
                  .map(
                    (src, idx) => `
                  <button type="button" class="pdp-thumb-btn ${idx === 0 ? 'is-active' : ''}" data-pdp-thumb="${escapeHtml(src)}" aria-label="View lookbook photograph ${idx + 1}">
                    <img src="${escapeHtml(src)}" alt="${escapeHtml(product.name)} photograph ${idx + 1}" referrerpolicy="no-referrer" />
                  </button>
                `
                  )
                  .join('')}
              </div>`
            : ''
        }
        <div style="font-size:0.75rem; letter-spacing:0.08em; text-transform:uppercase; color:var(--text-muted); margin-top:0.25rem; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
          <span>Studio Lookbook Photography</span>
          <a href="./collections.html#elora-atelier" class="btn-link" style="font-size:0.7rem;">View Sketch in ELORA Atelier</a>
        </div>
      </div>

      <div class="pdp-info">
        <div>
          <span class="kicker" style="margin-bottom:0.35rem;">
            ${escapeHtml(product.collectionLabel)} &middot; ${escapeHtml(product.categoryLabel)}
            ${product.badge ? ` &middot; ${escapeHtml(product.badge)}` : ''}
          </span>
          <h1 class="pdp-title">${escapeHtml(product.name)}</h1>
        </div>

        <div class="pdp-price">
          <span>${formatPKR(product.price)}</span>
          ${product.originalPrice ? `<span class="price-original">${formatPKR(product.originalPrice)}</span>` : ''}
        </div>

        <p style="color:var(--text-muted);">${escapeHtml(product.description)}</p>

        <div>
          <div class="option-label-row">
            <span class="form-label">Color: <span id="pdp-color-label">${escapeHtml(selectedColor)}</span></span>
          </div>
          <div class="color-options">
            ${product.colors
              .map(
                (c, idx) => `
              <button
                type="button"
                class="color-swatch-btn ${idx === 0 ? 'is-selected' : ''}"
                data-pdp-color="${escapeHtml(c.name)}"
                aria-label="Color ${escapeHtml(c.name)}"
              >
                <span class="color-swatch-fill" style="background-color:${escapeHtml(c.hex)};"></span>
              </button>
            `
              )
              .join('')}
          </div>
        </div>

        <div>
          <div class="option-label-row">
            <span class="form-label">Size <span id="pdp-size-label" style="color:var(--text-muted); font-weight:400;"></span></span>
            <button type="button" class="btn-link" style="font-size:0.7rem;" data-open-size-guide>Size Guide</button>
          </div>
          <div class="size-options" role="radiogroup" aria-label="Choose garment size">
            ${product.sizes
              .map(
                (sz) => `
              <button type="button" class="size-btn" data-pdp-size="${escapeHtml(sz)}">${escapeHtml(sz)}</button>
            `
              )
              .join('')}
          </div>
          <p class="form-error" id="pdp-validation-error" style="margin-top:0.35rem;"></p>
        </div>

        <div>
          <div class="option-label-row">
            <span class="form-label">Quantity</span>
          </div>
          <div class="qty-stepper">
            <button type="button" id="pdp-qty-minus" aria-label="Decrease quantity">&minus;</button>
            <span id="pdp-qty-value">1</span>
            <button type="button" id="pdp-qty-plus" aria-label="Increase quantity">+</button>
          </div>
        </div>

        <div class="pdp-buy-actions">
          <button type="button" class="btn btn-primary" style="flex:1 1 220px;" id="pdp-add-bag-btn">
            Add to Bag
          </button>
          <button
            type="button"
            class="btn btn-secondary"
            id="pdp-wishlist-btn"
            aria-pressed="${wishActive ? 'true' : 'false'}"
          >
            ${wishActive ? 'Saved in Wishlist' : 'Add to Wishlist'}
          </button>
        </div>

        <div class="pdp-accordion">
          <div class="accordion-item is-open">
            <button type="button" class="accordion-trigger" aria-expanded="true">
              <span>Fabric &amp; Craftsmanship</span>
              <span>&minus;</span>
            </button>
            <div class="accordion-panel">${escapeHtml(product.fabric)}</div>
          </div>
          <div class="accordion-item">
            <button type="button" class="accordion-trigger" aria-expanded="false">
              <span>Care Instructions</span>
              <span>+</span>
            </button>
            <div class="accordion-panel">
              <ul style="list-style:disc; padding-left:1.25rem; display:flex; flex-direction:column; gap:0.3rem;">
                ${product.care.map((c) => `<li>${escapeHtml(c)}</li>`).join('')}
              </ul>
            </div>
          </div>
          <div class="accordion-item">
            <button type="button" class="accordion-trigger" aria-expanded="false">
              <span>Shipping &amp; Returns</span>
              <span>+</span>
            </button>
            <div class="accordion-panel">
              Flat PKR 350 nationwide delivery, or complimentary shipping on orders above PKR 10,000. 14-day unworn exchange policy with original tags attached.
            </div>
          </div>
        </div>
      </div>
    `;

    // Thumbnail switching
    container.querySelectorAll('[data-pdp-thumb]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mainPhoto = document.getElementById('pdp-main-photo');
        if (mainPhoto) mainPhoto.src = btn.getAttribute('data-pdp-thumb');
        container.querySelectorAll('[data-pdp-thumb]').forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
      });
    });

    // Color selection
    container.querySelectorAll('[data-pdp-color]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedColor = btn.getAttribute('data-pdp-color');
        container.querySelectorAll('[data-pdp-color]').forEach((b) => b.classList.remove('is-selected'));
        btn.classList.add('is-selected');
        const label = document.getElementById('pdp-color-label');
        if (label) label.textContent = selectedColor;
      });
    });

    // Size selection
    container.querySelectorAll('[data-pdp-size]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedSize = btn.getAttribute('data-pdp-size');
        container.querySelectorAll('[data-pdp-size]').forEach((b) => b.classList.remove('is-selected'));
        btn.classList.add('is-selected');
        const label = document.getElementById('pdp-size-label');
        if (label) label.textContent = `— ${selectedSize}`;
        const err = document.getElementById('pdp-validation-error');
        if (err) err.textContent = '';
      });
    });

    // Quantity stepper
    document.getElementById('pdp-qty-minus')?.addEventListener('click', () => {
      quantity = Math.max(1, quantity - 1);
      document.getElementById('pdp-qty-value').textContent = String(quantity);
    });
    document.getElementById('pdp-qty-plus')?.addEventListener('click', () => {
      quantity = Math.min(10, quantity + 1);
      document.getElementById('pdp-qty-value').textContent = String(quantity);
    });

    // Add to Bag with required validation
    document.getElementById('pdp-add-bag-btn')?.addEventListener('click', () => {
      const err = document.getElementById('pdp-validation-error');
      if (!selectedSize) {
        if (err) err.textContent = 'Please select a size before adding this piece to your bag.';
        return;
      }
      addToCart({
        productId: product.id,
        size: selectedSize,
        color: selectedColor,
        quantity,
      });
      showToast(`Added ${product.name} (${selectedSize}) to bag`, 'View Bag', './cart.html');
    });

    // Wishlist toggle
    document.getElementById('pdp-wishlist-btn')?.addEventListener('click', (e) => {
      const added = toggleWishlist(product.id);
      e.currentTarget.textContent = added ? 'Saved in Wishlist' : 'Add to Wishlist';
      e.currentTarget.setAttribute('aria-pressed', added ? 'true' : 'false');
      showToast(added ? 'Saved to your Wishlist' : 'Removed from Wishlist', 'View Wishlist', './wishlist.html');
    });

    // Accordion toggle
    container.querySelectorAll('.accordion-trigger').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const item = trigger.closest('.accordion-item');
        const open = item.classList.toggle('is-open');
        trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
        trigger.lastElementChild.textContent = open ? '−' : '+';
      });
    });
  }

  // Related Products
  const relatedGrid = document.getElementById('pdp-related-grid');
  if (relatedGrid) {
    const related = PRODUCTS.filter((p) => p.id !== product.id && p.category === product.category).slice(0, 4);
    relatedGrid.innerHTML = related.map((p) => renderProductCard(p)).join('');
  }

  // Recently Viewed Products
  const recentSection = document.getElementById('pdp-recent-section');
  const recentGrid = document.getElementById('pdp-recent-grid');
  if (recentSection && recentGrid) {
    const recentIds = getRecentlyViewed().filter((id) => id !== product.id).slice(0, 4);
    const recentProducts = recentIds.map((id) => getProductById(id)).filter(Boolean);
    if (recentProducts.length > 0) {
      recentSection.hidden = false;
      recentGrid.innerHTML = recentProducts.map((p) => renderProductCard(p)).join('');
    }
  }

  updateHeaderCounts();
});
