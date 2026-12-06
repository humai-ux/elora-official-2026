/**
 * ELORA — Shop All & New Arrivals Controller
 */
import { PRODUCTS, COLLECTIONS } from './products.js';
import { renderProductCard, updateHeaderCounts } from './main.js';

const state = {
  category: 'all',
  collection: 'all',
  onlyNew: false,
  search: '',
  sort: 'featured',
};

function readQueryParams() {
  const params = new URLSearchParams(window.location.search);
  const category = params.get('category');
  const filter = params.get('filter');
  const collection = params.get('collection');
  const search = params.get('search');
  const sort = params.get('sort');

  if (category && ['dresses', 'tops', 'coords', 'outerwear'].includes(category)) {
    state.category = category;
  }
  if (filter === 'new-arrivals') {
    state.onlyNew = true;
    state.sort = 'newest';
  }
  if (collection && COLLECTIONS.some((c) => c.id === collection)) {
    state.collection = collection;
  }
  if (search) {
    state.search = search;
  }
  if (sort) {
    state.sort = sort;
  }
}

function updateBannerHeader() {
  const kicker = document.getElementById('shop-banner-kicker');
  const title = document.getElementById('shop-banner-title');
  const subtitle = document.getElementById('shop-banner-subtitle');

  if (state.onlyNew) {
    if (kicker) kicker.textContent = 'Fresh From The Atelier';
    if (title) title.textContent = 'New Arrivals';
    if (subtitle) {
      subtitle.textContent =
        'Our latest silk dresses, sculpted knitwear, and tailored co-ord sets designed for timeless wear.';
    }
    return;
  }

  const categoryNames = {
    all: 'Shop All Clothing',
    dresses: 'Dresses',
    tops: 'Tops & Blouses',
    coords: 'Co-ord Sets',
    outerwear: 'Outerwear',
  };

  if (kicker) kicker.textContent = 'Women’s Ready-to-Wear';
  if (title) title.textContent = categoryNames[state.category] || 'Shop All Clothing';
  if (subtitle) {
    subtitle.textContent =
      'Curated women’s garments crafted in natural silk, Belgian linen, organic poplin, and wool-cashmere blends.';
  }
}

function filterAndSortProducts() {
  let list = [...PRODUCTS];

  if (state.onlyNew) {
    list = list.filter((p) => p.isNewArrival);
  }
  if (state.category !== 'all') {
    list = list.filter((p) => p.category === state.category);
  }
  if (state.collection !== 'all') {
    list = list.filter((p) => p.collection === state.collection);
  }
  if (state.search.trim()) {
    const q = state.search.trim().toLowerCase();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q) ||
        p.collectionLabel.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.keywords.some((k) => k.toLowerCase().includes(q))
    );
  }

  switch (state.sort) {
    case 'price-asc':
      list.sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      list.sort((a, b) => b.price - a.price);
      break;
    case 'alpha-asc':
      list.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case 'newest':
      list.sort((a, b) => Number(b.isNewArrival) - Number(a.isNewArrival));
      break;
    default:
      list.sort((a, b) => Number(b.isBestseller) - Number(a.isBestseller));
  }

  return list;
}

function renderShop() {
  const grid = document.getElementById('shop-product-grid');
  const countEl = document.getElementById('shop-results-count');
  const clearBtn = document.getElementById('shop-clear-filters');
  if (!grid || !countEl) return;

  updateBannerHeader();

  // Sync UI Controls
  document.querySelectorAll('[data-filter-category]').forEach((btn) => {
    const cat = btn.getAttribute('data-filter-category');
    const isNewBtn = cat === 'new-arrivals';
    const active = isNewBtn ? state.onlyNew : !state.onlyNew && state.category === cat;
    btn.classList.toggle('is-active', active);
  });

  const searchInput = document.getElementById('shop-search-input');
  if (searchInput && searchInput.value !== state.search) {
    searchInput.value = state.search;
  }

  const collectionSelect = document.getElementById('shop-collection-select');
  if (collectionSelect) collectionSelect.value = state.collection;

  const sortSelect = document.getElementById('shop-sort-select');
  if (sortSelect) sortSelect.value = state.sort;

  const filtered = filterAndSortProducts();
  countEl.textContent = `Showing ${filtered.length} of ${PRODUCTS.length} pieces`;

  const hasActiveFilter =
    state.category !== 'all' || state.collection !== 'all' || state.onlyNew || state.search.trim() !== '';
  if (clearBtn) clearBtn.hidden = !hasActiveFilter;

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <h3>No matching pieces found</h3>
        <p>No garments matched your current filter or search terms. Reset your filters to explore the full ELORA collection.</p>
        <button type="button" class="btn btn-primary" id="empty-reset-btn">Clear All Filters</button>
      </div>
    `;
    document.getElementById('empty-reset-btn')?.addEventListener('click', resetFilters);
  } else {
    grid.innerHTML = filtered.map((p) => renderProductCard(p)).join('');
  }

  updateHeaderCounts();
}

function resetFilters() {
  state.category = 'all';
  state.collection = 'all';
  state.onlyNew = false;
  state.search = '';
  state.sort = 'featured';
  const url = new URL(window.location.href);
  url.search = '';
  window.history.replaceState({}, '', url);
  renderShop();
}

document.addEventListener('DOMContentLoaded', () => {
  readQueryParams();

  document.querySelectorAll('[data-filter-category]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.getAttribute('data-filter-category');
      if (cat === 'new-arrivals') {
        state.onlyNew = true;
        state.category = 'all';
      } else {
        state.onlyNew = false;
        state.category = cat;
      }
      renderShop();
    });
  });

  document.getElementById('shop-collection-select')?.addEventListener('change', (e) => {
    state.collection = e.target.value;
    renderShop();
  });

  document.getElementById('shop-sort-select')?.addEventListener('change', (e) => {
    state.sort = e.target.value;
    renderShop();
  });

  document.getElementById('shop-search-input')?.addEventListener('input', (e) => {
    state.search = e.target.value;
    renderShop();
  });

  document.getElementById('shop-clear-filters')?.addEventListener('click', resetFilters);

  renderShop();
});
