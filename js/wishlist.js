/**
 * ELORA — Wishlist Page Controller
 */
import { PRODUCTS, formatPKR, getProductById } from './products.js';
import { getWishlist, removeFromWishlist } from './storage.js';
import { escapeHtml, openQuickView, showToast, updateHeaderCounts } from './main.js';

function renderWishlist() {
  const container = document.getElementById('wishlist-container');
  const countEl = document.getElementById('wishlist-page-count');
  if (!container) return;

  const ids = getWishlist();
  const items = ids.map((id) => getProductById(id)).filter(Boolean);

  if (countEl) {
    countEl.textContent = `${items.length} ${items.length === 1 ? 'saved piece' : 'saved pieces'}`;
  }

  if (items.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <h3>Your Wishlist is Empty</h3>
        <p>Save your favorite dresses, silk blouses, co-ord sets, and tailored outerwear while you browse.</p>
        <a href="./shop.html" class="btn btn-primary">Explore Collection</a>
      </div>
    `;
    updateHeaderCounts();
    return;
  }

  container.innerHTML = `
    <div class="product-grid">
      ${items
        .map(
          (p) => `
        <article class="product-card">
          <div class="product-card-media">
            <a href="./product.html?id=${encodeURIComponent(p.id)}" class="product-card-link">
              <img
                src="${escapeHtml(p.images[0])}"
                alt="${escapeHtml(p.name)}"
                class="product-card-img product-card-img-primary"
                referrerpolicy="no-referrer"
                onerror="window.eloraImgFallback && window.eloraImgFallback(this, '${escapeHtml(p.name)}')"
              />
            </a>
          </div>
          <div class="product-card-body">
            <div class="product-card-meta">${escapeHtml(p.categoryLabel)} &middot; ${escapeHtml(p.collectionLabel)}</div>
            <h3 class="product-card-title">
              <a href="./product.html?id=${encodeURIComponent(p.id)}">${escapeHtml(p.name)}</a>
            </h3>
            <div class="product-card-price" style="margin-bottom:0.6rem;">
              <span class="price-current">${formatPKR(p.price)}</span>
            </div>
            <div style="display:flex; gap:0.5rem; margin-top:auto;">
              <button type="button" class="btn btn-primary btn-sm" style="flex:1;" data-move-bag="${escapeHtml(p.id)}">
                Move to Bag
              </button>
              <button type="button" class="btn btn-secondary btn-sm" data-remove-wish="${escapeHtml(p.id)}">
                Remove
              </button>
            </div>
          </div>
        </article>
      `
        )
        .join('')}
    </div>
  `;

  updateHeaderCounts();
}

document.addEventListener('DOMContentLoaded', () => {
  renderWishlist();

  document.getElementById('wishlist-container')?.addEventListener('click', (e) => {
    const removeBtn = e.target.closest('[data-remove-wish]');
    if (removeBtn) {
      const id = removeBtn.getAttribute('data-remove-wish');
      removeFromWishlist(id);
      showToast('Removed from Wishlist');
      renderWishlist();
      return;
    }

    const moveBtn = e.target.closest('[data-move-bag]');
    if (moveBtn) {
      const id = moveBtn.getAttribute('data-move-bag');
      openQuickView(id, {
        onAdded: (addedId) => {
          removeFromWishlist(addedId);
          renderWishlist();
        },
      });
    }
  });

  window.addEventListener('elora:state-updated', renderWishlist);
});
