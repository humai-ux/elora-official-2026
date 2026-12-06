/**
 * ELORA — Shared Navigation, Search, Quick View, Size Guide, Product Card Renderer & Toasts
 */
import { PRODUCTS, formatPKR, getProductById } from './products.js';
import {
  getWishlist,
  isInWishlist,
  toggleWishlist,
  getCartCount,
  addToCart,
  isAnnouncementClosed,
  closeAnnouncement,
} from './storage.js';
import { isValidEmail } from './validation.js';

/* ---------- SVG Icon Helpers ---------- */
const HEART_SVG = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`;

/* ---------- Toast Notifications ---------- */
export function showToast(message, actionLabel = '', actionHref = '') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'status');

  const textSpan = document.createElement('span');
  textSpan.textContent = message;
  toast.appendChild(textSpan);

  if (actionLabel && actionHref) {
    const link = document.createElement('a');
    link.href = actionHref;
    link.textContent = actionLabel;
    link.style.textDecoration = 'underline';
    link.style.color = '#D9C5A5';
    link.style.whiteSpace = 'nowrap';
    toast.appendChild(link);
  }

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.25s ease';
    setTimeout(() => toast.remove(), 260);
  }, 3200);
}

/* ---------- Image Fallback Helper ---------- */
export function handleImgError(imgEl, title = 'ELORA') {
  if (!imgEl || imgEl.dataset.fallbackApplied) return;
  imgEl.dataset.fallbackApplied = 'true';
  const fallback = document.createElement('div');
  fallback.className = 'img-fallback-box';
  fallback.innerHTML = `<span class="kicker" style="margin-bottom:0.25rem;">ELORA Atelier</span><span>${escapeHtml(title)}</span>`;
  imgEl.replaceWith(fallback);
}

export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/* ---------- Reusable Product Card HTML ---------- */
export function renderProductCard(product, extraMeta = '') {
  const active = isInWishlist(product.id);
  const primaryImg = product.images[0];
  const secondaryImg = product.images.length > 1 ? product.images[1] : null;

  const metaParts = [escapeHtml(product.categoryLabel)];
  if (product.badge) {
    metaParts.push(`<span class="product-card-tag">${escapeHtml(product.badge)}</span>`);
  }
  if (extraMeta) {
    metaParts.push(`<span>${escapeHtml(extraMeta)}</span>`);
  }

  return `
    <article class="product-card" data-product-id="${escapeHtml(product.id)}">
      <div class="product-card-media">
        <a href="./product.html?id=${encodeURIComponent(product.id)}" class="product-card-link" aria-label="${escapeHtml(product.name)}">
          <img
            src="${escapeHtml(primaryImg)}"
            alt="${escapeHtml(product.name)}"
            class="product-card-img product-card-img-primary"
            loading="lazy"
            referrerpolicy="no-referrer"
            onerror="window.eloraImgFallback && window.eloraImgFallback(this, '${escapeHtml(product.name)}')"
          />
          ${
            secondaryImg
              ? `<img
                  src="${escapeHtml(secondaryImg)}"
                  alt=""
                  aria-hidden="true"
                  class="product-card-img product-card-img-secondary"
                  loading="lazy"
                  referrerpolicy="no-referrer"
                  onerror="this.style.display='none'"
                />`
              : ''
          }
        </a>
        <button
          type="button"
          class="product-card-wishlist ${active ? 'is-active' : ''}"
          data-wishlist-btn="${escapeHtml(product.id)}"
          aria-label="${active ? 'Remove from wishlist' : 'Save to wishlist'}"
          aria-pressed="${active ? 'true' : 'false'}"
        >
          ${HEART_SVG}
        </button>
        <div class="product-card-quick-bar">
          <button type="button" class="quick-bar-btn" data-quick-view="${escapeHtml(product.id)}">Quick View</button>
          <button type="button" class="quick-bar-btn" data-quick-add="${escapeHtml(product.id)}">Add to Bag</button>
        </div>
      </div>
      <div class="product-card-body">
        <div class="product-card-meta">${metaParts.join(' <span aria-hidden="true">&middot;</span> ')}</div>
        <h3 class="product-card-title">
          <a href="./product.html?id=${encodeURIComponent(product.id)}">${escapeHtml(product.name)}</a>
        </h3>
        <div class="product-card-price">
          <span class="price-current">${formatPKR(product.price)}</span>
          ${
            product.originalPrice
              ? `<span class="price-original">${formatPKR(product.originalPrice)}</span>`
              : ''
          }
        </div>
      </div>
    </article>
  `;
}

/* ---------- Header Badge Updates ---------- */
export function updateHeaderCounts() {
  const wishlistCount = getWishlist().length;
  const bagCount = getCartCount();

  document.querySelectorAll('[data-wishlist-count]').forEach((badge) => {
    badge.textContent = String(wishlistCount);
    badge.classList.toggle('is-empty', wishlistCount === 0);
  });

  document.querySelectorAll('[data-bag-count]').forEach((badge) => {
    badge.textContent = String(bagCount);
    badge.classList.toggle('is-empty', bagCount === 0);
  });

  document.querySelectorAll('[data-wishlist-btn]').forEach((btn) => {
    const pid = btn.getAttribute('data-wishlist-btn');
    const active = isInWishlist(pid);
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    btn.setAttribute('aria-label', active ? 'Remove from wishlist' : 'Save to wishlist');
  });
}

/* ---------- Inject Shared Interactive Overlays ---------- */
function injectOverlays() {
  if (document.getElementById('elora-overlays-root')) return;
  const root = document.createElement('div');
  root.id = 'elora-overlays-root';
  root.innerHTML = `
    <!-- Mobile Navigation Drawer -->
    <div class="mobile-drawer-backdrop" id="mobile-drawer-backdrop"></div>
    <aside class="mobile-drawer" id="mobile-drawer" aria-label="Mobile Navigation" aria-hidden="true">
      <div>
        <div class="mobile-drawer-head">
          <a href="./index.html" class="brand-logo" style="font-size:1.3rem;">ELORA</a>
          <button type="button" class="icon-btn" id="mobile-drawer-close" aria-label="Close navigation menu">&times;</button>
        </div>
        <nav class="mobile-drawer-links" aria-label="Mobile Primary">
          <a href="./index.html">Home</a>
          <a href="./shop.html">Shop All</a>
          <a href="./shop.html?filter=new-arrivals">New Arrivals</a>
          <a href="./collections.html">Collections</a>
          <a href="./style-studio.html">Style Studio</a>
          <a href="./about.html">About ELORA</a>
          <a href="./contact.html">Contact &amp; FAQ</a>
        </nav>
      </div>
      <div class="mobile-drawer-footer">
        <a href="./login.html">Account / Sign In</a>
        <a href="./wishlist.html">Saved Wishlist</a>
        <a href="./cart.html">Shopping Bag</a>
      </div>
    </aside>

    <!-- Search Overlay -->
    <div class="search-overlay" id="search-overlay" aria-hidden="true" role="dialog" aria-label="Search ELORA catalogue">
      <div class="search-panel">
        <div class="container">
          <div class="search-bar-row">
            <input
              type="search"
              id="global-search-input"
              class="search-input"
              placeholder="Search dresses, silk blouses, co-ords, trench coats..."
              aria-label="Search women's clothing"
            />
            <button type="button" class="btn btn-sm btn-primary" id="global-search-submit">Search</button>
            <button type="button" class="icon-btn" id="search-overlay-close" aria-label="Close search">&times;</button>
          </div>
          <div id="search-suggestions-meta" class="results-count" style="margin-top:0.85rem;"></div>
          <div id="search-suggestions" class="search-suggestions"></div>
        </div>
      </div>
    </div>

    <!-- Quick View Modal -->
    <div class="modal-backdrop" id="quick-view-modal" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="qv-title">
      <div class="modal-dialog">
        <button type="button" class="modal-close" id="qv-close" aria-label="Close quick view">&times;</button>
        <div class="quick-view-grid" id="qv-content"></div>
      </div>
    </div>

    <!-- Size Guide Modal -->
    <div class="modal-backdrop" id="size-guide-modal" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="sg-title">
      <div class="modal-dialog" style="max-width:640px; padding:2rem;">
        <button type="button" class="modal-close" id="sg-close" aria-label="Close size guide">&times;</button>
        <span class="kicker">Atelier Fit Reference</span>
        <h2 id="sg-title" class="section-title" style="font-size:1.75rem; margin-bottom:0.5rem;">Women's Size Guide</h2>
        <p style="font-size:0.875rem; color:var(--text-muted); margin-bottom:1.25rem;">
          All measurements are in inches. If you sit between sizes, choose the larger size for relaxed tailoring.
        </p>
        <table class="size-table">
          <thead>
            <tr>
              <th>Size</th>
              <th>Bust</th>
              <th>Waist</th>
              <th>Hip</th>
              <th>UK / EU</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>XS</td><td>32"</td><td>25"</td><td>35"</td><td>6 / 34</td></tr>
            <tr><td>S</td><td>34"</td><td>27"</td><td>37"</td><td>8 / 36</td></tr>
            <tr><td>M</td><td>36"</td><td>29"</td><td>39"</td><td>10 / 38</td></tr>
            <tr><td>L</td><td>38.5"</td><td>31.5"</td><td>41.5"</td><td>12–14 / 40–42</td></tr>
            <tr><td>XL</td><td>41"</td><td>34"</td><td>44"</td><td>16 / 44</td></tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Back to Top & Toast Container -->
    <button type="button" class="back-to-top" id="back-to-top" aria-label="Back to top">&uarr;</button>
    <div class="toast-container" id="toast-container" aria-live="polite"></div>
  `;
  document.body.appendChild(root);
}

/* ---------- Quick View Controller ---------- */
let qvState = { productId: null, size: null, color: null, onAdded: null };

export function openQuickView(productId, options = {}) {
  const product = getProductById(productId);
  const modal = document.getElementById('quick-view-modal');
  const content = document.getElementById('qv-content');
  if (!product || !modal || !content) return;

  qvState = {
    productId: product.id,
    size: null,
    color: product.colors[0].name,
    onAdded: options.onAdded || null,
  };

  content.innerHTML = `
    <div class="quick-view-media">
      <img
        src="${escapeHtml(product.images[0])}"
        alt="${escapeHtml(product.name)}"
        referrerpolicy="no-referrer"
        onerror="window.eloraImgFallback && window.eloraImgFallback(this, '${escapeHtml(product.name)}')"
      />
    </div>
    <div class="quick-view-body">
      <div>
        <span class="kicker" style="margin-bottom:0.35rem;">${escapeHtml(product.collectionLabel)}</span>
        <h2 id="qv-title" style="font-size:1.6rem; line-height:1.2; margin-bottom:0.5rem;">${escapeHtml(product.name)}</h2>
        <div class="pdp-price">
          <span>${formatPKR(product.price)}</span>
          ${product.originalPrice ? `<span class="price-original">${formatPKR(product.originalPrice)}</span>` : ''}
        </div>
      </div>
      <p style="font-size:0.9rem; color:var(--text-muted);">${escapeHtml(product.description)}</p>
      <div>
        <div class="option-label-row">
          <span class="form-label">Color: <span id="qv-color-name">${escapeHtml(qvState.color)}</span></span>
        </div>
        <div class="color-options">
          ${product.colors
            .map(
              (c, idx) => `
            <button
              type="button"
              class="color-swatch-btn ${idx === 0 ? 'is-selected' : ''}"
              data-qv-color="${escapeHtml(c.name)}"
              aria-label="Select color ${escapeHtml(c.name)}"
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
          <span class="form-label">Select Size</span>
          <button type="button" class="btn-link" style="font-size:0.68rem;" data-open-size-guide>Size Guide</button>
        </div>
        <div class="size-options">
          ${product.sizes
            .map(
              (sz) => `<button type="button" class="size-btn" data-qv-size="${escapeHtml(sz)}">${escapeHtml(sz)}</button>`
            )
            .join('')}
        </div>
        <p class="form-error" id="qv-size-error" style="margin-top:0.35rem;"></p>
      </div>
      <div style="display:flex; flex-direction:column; gap:0.65rem; margin-top:0.25rem;">
        <button type="button" class="btn btn-primary btn-full" id="qv-add-btn">Add to Bag</button>
        <a href="./product.html?id=${encodeURIComponent(product.id)}" class="btn btn-secondary btn-full">View Full Details</a>
      </div>
    </div>
  `;

  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
}

export function closeQuickView() {
  const modal = document.getElementById('quick-view-modal');
  if (!modal) return;
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
}

export function openSizeGuide() {
  const modal = document.getElementById('size-guide-modal');
  if (!modal) return;
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
}

function closeSizeGuide() {
  const modal = document.getElementById('size-guide-modal');
  if (!modal) return;
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
}

/* ---------- Live Search Controller ---------- */
function renderSearchSuggestions(query) {
  const grid = document.getElementById('search-suggestions');
  const meta = document.getElementById('search-suggestions-meta');
  if (!grid || !meta) return;

  const q = query.trim().toLowerCase();
  const matches = q
    ? PRODUCTS.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.categoryLabel.toLowerCase().includes(q) ||
          p.collectionLabel.toLowerCase().includes(q) ||
          p.keywords.some((k) => k.toLowerCase().includes(q))
      )
    : PRODUCTS.filter((p) => p.isBestseller || p.isNewArrival).slice(0, 4);

  if (!q) {
    meta.textContent = 'Popular Searches & Curated Pieces';
  } else if (matches.length === 0) {
    meta.textContent = `No pieces found for "${query}". Try searching "silk", "linen", "dress", or "coat".`;
    grid.innerHTML = '';
    return;
  } else {
    meta.textContent = `${matches.length} ${matches.length === 1 ? 'piece' : 'pieces'} matching "${query}"`;
  }

  grid.innerHTML = matches
    .slice(0, 6)
    .map(
      (p) => `
      <a href="./product.html?id=${encodeURIComponent(p.id)}" class="search-suggestion-item">
        <img
          src="${escapeHtml(p.images[0])}"
          alt="${escapeHtml(p.name)}"
          class="search-suggestion-thumb"
          referrerpolicy="no-referrer"
          onerror="this.style.display='none'"
        />
        <div>
          <div style="font-size:0.7rem; text-transform:uppercase; letter-spacing:0.08em; color:var(--text-muted);">${escapeHtml(p.categoryLabel)}</div>
          <div style="font-family:var(--font-display); font-size:0.95rem; line-height:1.25;">${escapeHtml(p.name)}</div>
          <div style="font-size:0.82rem; margin-top:0.2rem;">${formatPKR(p.price)}</div>
        </div>
      </a>
    `
    )
    .join('');
}

/* ---------- Initialize Global Shell ---------- */
function initShell() {
  window.eloraImgFallback = handleImgError;
  injectOverlays();
  updateHeaderCounts();

  // Announcement bar
  const announcement = document.querySelector('.announcement-bar');
  if (announcement) {
    if (isAnnouncementClosed()) {
      announcement.classList.add('is-hidden');
    }
    const closeBtn = announcement.querySelector('.announcement-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        announcement.classList.add('is-hidden');
        closeAnnouncement();
      });
    }
  }

  // Highlight active nav link
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  const currentSearch = window.location.search;
  document.querySelectorAll('.primary-nav .nav-link').forEach((link) => {
    const href = (link.getAttribute('href') || '').replace('./', '');
    if (currentPath === 'shop.html' && currentSearch.includes('filter=new-arrivals')) {
      link.classList.toggle('is-active', href === 'shop.html?filter=new-arrivals');
    } else if (href === currentPath) {
      link.classList.add('is-active');
    }
  });

  // Sticky Header Shadow + Back-to-Top
  const header = document.querySelector('.site-header');
  const backToTop = document.getElementById('back-to-top');
  window.addEventListener(
    'scroll',
    () => {
      const y = window.scrollY;
      if (header) header.classList.toggle('is-scrolled', y > 16);
      if (backToTop) backToTop.classList.toggle('is-visible', y > 420);
    },
    { passive: true }
  );

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // Mobile Drawer
  const menuBtn = document.getElementById('mobile-menu-toggle');
  const drawer = document.getElementById('mobile-drawer');
  const drawerBackdrop = document.getElementById('mobile-drawer-backdrop');
  const drawerClose = document.getElementById('mobile-drawer-close');

  const setDrawer = (open) => {
    if (!drawer || !drawerBackdrop) return;
    drawer.classList.toggle('is-open', open);
    drawerBackdrop.classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    if (menuBtn) menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
  };

  if (menuBtn) menuBtn.addEventListener('click', () => setDrawer(true));
  if (drawerClose) drawerClose.addEventListener('click', () => setDrawer(false));
  if (drawerBackdrop) drawerBackdrop.addEventListener('click', () => setDrawer(false));

  // Search Overlay
  const searchBtn = document.getElementById('header-search-btn');
  const searchOverlay = document.getElementById('search-overlay');
  const searchClose = document.getElementById('search-overlay-close');
  const searchInput = document.getElementById('global-search-input');
  const searchSubmit = document.getElementById('global-search-submit');

  const setSearch = (open) => {
    if (!searchOverlay) return;
    searchOverlay.classList.toggle('is-open', open);
    searchOverlay.setAttribute('aria-hidden', open ? 'false' : 'true');
    if (open) {
      renderSearchSuggestions(searchInput ? searchInput.value : '');
      setTimeout(() => searchInput && searchInput.focus(), 60);
    }
  };

  if (searchBtn) searchBtn.addEventListener('click', () => setSearch(true));
  if (searchClose) searchClose.addEventListener('click', () => setSearch(false));
  if (searchOverlay) {
    searchOverlay.addEventListener('click', (e) => {
      if (e.target === searchOverlay) setSearch(false);
    });
  }
  if (searchInput) {
    searchInput.addEventListener('input', () => renderSearchSuggestions(searchInput.value));
    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const q = searchInput.value.trim();
        window.location.href = q ? `./shop.html?search=${encodeURIComponent(q)}` : './shop.html';
      }
    });
  }
  if (searchSubmit) {
    searchSubmit.addEventListener('click', () => {
      const q = searchInput ? searchInput.value.trim() : '';
      window.location.href = q ? `./shop.html?search=${encodeURIComponent(q)}` : './shop.html';
    });
  }

  // Modals close handlers
  const qvModal = document.getElementById('quick-view-modal');
  const sgModal = document.getElementById('size-guide-modal');
  document.getElementById('qv-close')?.addEventListener('click', closeQuickView);
  document.getElementById('sg-close')?.addEventListener('click', closeSizeGuide);
  qvModal?.addEventListener('click', (e) => {
    if (e.target === qvModal) closeQuickView();
  });
  sgModal?.addEventListener('click', (e) => {
    if (e.target === sgModal) closeSizeGuide();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      setDrawer(false);
      setSearch(false);
      closeQuickView();
      closeSizeGuide();
    }
  });

  // Global Delegated Clicks (Product Cards, Quick View, Size Guide)
  document.addEventListener('click', (e) => {
    const wishBtn = e.target.closest('[data-wishlist-btn]');
    if (wishBtn) {
      e.preventDefault();
      const pid = wishBtn.getAttribute('data-wishlist-btn');
      const added = toggleWishlist(pid);
      showToast(added ? 'Saved to your Wishlist' : 'Removed from Wishlist', 'View Wishlist', './wishlist.html');
      return;
    }

    const qvBtn = e.target.closest('[data-quick-view]');
    if (qvBtn) {
      e.preventDefault();
      openQuickView(qvBtn.getAttribute('data-quick-view'));
      return;
    }

    const qaBtn = e.target.closest('[data-quick-add]');
    if (qaBtn) {
      e.preventDefault();
      const product = getProductById(qaBtn.getAttribute('data-quick-add'));
      if (!product) return;
      const defaultSize = product.sizes.includes('M') ? 'M' : product.sizes[0];
      const defaultColor = product.colors[0].name;
      addToCart({ productId: product.id, size: defaultSize, color: defaultColor, quantity: 1 });
      showToast(`Added ${product.name} (${defaultSize}) to bag`, 'View Bag', './cart.html');
      return;
    }

    const sgTrigger = e.target.closest('[data-open-size-guide]');
    if (sgTrigger) {
      e.preventDefault();
      openSizeGuide();
      return;
    }

    const qvSizeBtn = e.target.closest('[data-qv-size]');
    if (qvSizeBtn) {
      qvState.size = qvSizeBtn.getAttribute('data-qv-size');
      document.querySelectorAll('[data-qv-size]').forEach((b) => b.classList.remove('is-selected'));
      qvSizeBtn.classList.add('is-selected');
      const err = document.getElementById('qv-size-error');
      if (err) err.textContent = '';
      return;
    }

    const qvColorBtn = e.target.closest('[data-qv-color]');
    if (qvColorBtn) {
      qvState.color = qvColorBtn.getAttribute('data-qv-color');
      document.querySelectorAll('[data-qv-color]').forEach((b) => b.classList.remove('is-selected'));
      qvColorBtn.classList.add('is-selected');
      const lbl = document.getElementById('qv-color-name');
      if (lbl) lbl.textContent = qvState.color;
      return;
    }

    if (e.target.closest('#qv-add-btn')) {
      if (!qvState.size) {
        const err = document.getElementById('qv-size-error');
        if (err) err.textContent = 'Please select a size before adding to your bag.';
        return;
      }
      const product = getProductById(qvState.productId);
      if (!product) return;
      addToCart({
        productId: product.id,
        size: qvState.size,
        color: qvState.color,
        quantity: 1,
      });
      if (typeof qvState.onAdded === 'function') {
        qvState.onAdded(product.id);
      }
      closeQuickView();
      showToast(`Added ${product.name} (${qvState.size}) to bag`, 'View Bag', './cart.html');
    }
  });

  // Newsletter Forms (Homepage & Footer)
  document.querySelectorAll('[data-newsletter-form]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = form.querySelector('input[type="email"]');
      const feedback = form.querySelector('[data-newsletter-feedback]');
      if (!input || !feedback) return;

      const email = input.value.trim();
      if (!isValidEmail(email)) {
        input.classList.add('is-invalid');
        feedback.className = 'form-feedback is-error';
        feedback.textContent = 'Please enter a valid email address.';
        feedback.hidden = false;
        return;
      }

      input.classList.remove('is-invalid');
      feedback.className = 'form-feedback is-success';
      feedback.textContent = `Thank you for joining ELORA. Curated edits will arrive at ${email}.`;
      feedback.hidden = false;
      input.value = '';
    });
  });

  window.addEventListener('elora:state-updated', updateHeaderCounts);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initShell);
} else {
  initShell();
}
