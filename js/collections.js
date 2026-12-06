/**
 * ELORA — Collections & ELORA Atelier Illustration Showcase Controller
 */
import { PRODUCTS, COLLECTIONS, formatPKR } from './products.js';
import { renderProductCard, escapeHtml, updateHeaderCounts } from './main.js';

let activeCollection = 'all';
let activeAtelierCat = 'all';

function renderCollectionsShowcase() {
  const showcase = document.getElementById('collections-showcase');
  if (!showcase) return;

  showcase.innerHTML = COLLECTIONS.map(
    (col, idx) => `
    <article class="editorial-split" style="padding-block:var(--space-10); border-bottom:1px solid var(--border-hairline);">
      <div class="editorial-media" style="${idx % 2 === 1 ? 'order:2;' : ''}">
        <img
          src="${escapeHtml(col.image)}"
          alt="${escapeHtml(col.name)}"
          loading="lazy"
          referrerpolicy="no-referrer"
          onerror="window.eloraImgFallback && window.eloraImgFallback(this, '${escapeHtml(col.name)}')"
        />
      </div>
      <div class="editorial-copy">
        <span class="kicker">${escapeHtml(col.kicker)}</span>
        <h2 class="section-title" style="margin-bottom:var(--space-4);">${escapeHtml(col.name)}</h2>
        <p>${escapeHtml(col.description)}</p>
        <div style="display:flex; flex-wrap:wrap; gap:var(--space-3);">
          <button type="button" class="btn btn-primary" data-select-collection="${escapeHtml(col.id)}">
            View Pieces Below
          </button>
          <a href="./shop.html?collection=${encodeURIComponent(col.id)}" class="btn btn-secondary">
            Open in Shop
          </a>
        </div>
      </div>
    </article>
  `
  ).join('');
}

function renderCollectionProducts() {
  const grid = document.getElementById('collections-product-grid');
  const count = document.getElementById('collections-count');
  if (!grid || !count) return;

  const items =
    activeCollection === 'all'
      ? PRODUCTS
      : PRODUCTS.filter((p) => p.collection === activeCollection);

  count.textContent = `Showing ${items.length} curated pieces`;
  grid.innerHTML = items.map((p) => renderProductCard(p)).join('');

  document.querySelectorAll('[data-col-tab]').forEach((tab) => {
    tab.classList.toggle('is-active', tab.getAttribute('data-col-tab') === activeCollection);
  });

  updateHeaderCounts();
}

function renderAtelierPlates() {
  const grid = document.getElementById('elora-atelier-grid');
  const count = document.getElementById('atelier-count');
  if (!grid || !count) return;

  const items =
    activeAtelierCat === 'all'
      ? PRODUCTS
      : PRODUCTS.filter((p) => p.category === activeAtelierCat);

  count.textContent = `${items.length} silhouette ${items.length === 1 ? 'plate' : 'plates'}`;

  grid.innerHTML = items
    .map(
      (p) => `
    <article class="product-card">
      <div class="product-card-media" style="border:1px solid var(--border-hairline);">
        <a href="./product.html?id=${encodeURIComponent(p.id)}" class="product-card-link" aria-label="View ${escapeHtml(p.name)}">
          <img
            src="${escapeHtml(p.atelierPlate)}"
            alt="${escapeHtml(p.name)} — ELORA Atelier silhouette illustration"
            class="product-card-img product-card-img-primary"
            loading="lazy"
            referrerpolicy="no-referrer"
            onerror="window.eloraImgFallback && window.eloraImgFallback(this, '${escapeHtml(p.name)}')"
          />
        </a>
      </div>
      <div class="product-card-body">
        <div class="product-card-meta">${escapeHtml(p.collectionLabel)} &middot; Atelier Study</div>
        <h3 class="product-card-title">
          <a href="./product.html?id=${encodeURIComponent(p.id)}">${escapeHtml(p.name)}</a>
        </h3>
        <p style="font-size:0.8rem; color:var(--text-muted); margin-top:0.15rem;">${escapeHtml(p.fabric)}</p>
        <div class="product-card-price" style="justify-content:space-between; align-items:center; margin-top:0.35rem;">
          <span class="price-current">${formatPKR(p.price)}</span>
          <a href="./product.html?id=${encodeURIComponent(p.id)}" class="btn-link" style="font-size:0.68rem;">View Garment</a>
        </div>
      </div>
    </article>
  `
    )
    .join('');

  document.querySelectorAll('[data-atelier-cat]').forEach((tab) => {
    tab.classList.toggle('is-active', tab.getAttribute('data-atelier-cat') === activeAtelierCat);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const colParam = params.get('collection');
  if (colParam && COLLECTIONS.some((c) => c.id === colParam)) {
    activeCollection = colParam;
  }

  renderCollectionsShowcase();
  renderCollectionProducts();
  renderAtelierPlates();

  document.addEventListener('click', (e) => {
    const tab = e.target.closest('[data-col-tab]');
    if (tab) {
      activeCollection = tab.getAttribute('data-col-tab');
      renderCollectionProducts();
      return;
    }

    const atelierTab = e.target.closest('[data-atelier-cat]');
    if (atelierTab) {
      activeAtelierCat = atelierTab.getAttribute('data-atelier-cat');
      renderAtelierPlates();
      return;
    }

    const selectBtn = e.target.closest('[data-select-collection]');
    if (selectBtn) {
      activeCollection = selectBtn.getAttribute('data-select-collection');
      renderCollectionProducts();
      document.getElementById('collections-browse')?.scrollIntoView({ behavior: 'smooth' });
    }
  });
});
