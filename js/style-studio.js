/**
 * ELORA — Interactive Style Studio (4-Step Fashion Discovery)
 */
import { PRODUCTS } from './products.js';
import { renderProductCard, escapeHtml, updateHeaderCounts } from './main.js';

const OCCASIONS = [
  { id: 'everyday', label: 'Everyday', desc: 'Effortless daily polish for errands, cafés, and studio mornings.' },
  { id: 'office', label: 'Office', desc: 'Sharp tailoring, breathable silk blouses, and structured suiting.' },
  { id: 'formal', label: 'Formal Events', desc: 'Refined evening silhouettes for receptions and gallery dinners.' },
  { id: 'festive', label: 'Festive Wear', desc: 'Luminous drape and celebratory heritage palettes.' },
  { id: 'casual', label: 'Casual Outings', desc: 'Relaxed elegance for weekend brunches and coastal afternoons.' },
];

const STYLES = [
  { id: 'minimalist', label: 'Minimalist', desc: 'Pure lines, restrained palettes, and architectural calm.' },
  { id: 'classic', label: 'Classic', desc: 'Timeless tailoring and enduring wardrobe foundations.' },
  { id: 'modern', label: 'Modern', desc: 'Crisp proportions and contemporary feminine cuts.' },
  { id: 'elegant', label: 'Elegant', desc: 'Fluid silk movement and refined romantic drape.' },
  { id: 'contemporary', label: 'Contemporary', desc: 'Relaxed studio shapes with artisanal texture.' },
];

const COLORS = [
  { id: 'neutral', label: 'Neutral', desc: 'Warm ivory, champagne, and soft beige.', hex: '#E8DFD1' },
  { id: 'pastel', label: 'Pastel', desc: 'Muted dusty rose, blush, and soft sage.', hex: '#C99D98' },
  { id: 'earthy', label: 'Earthy', desc: 'Sienna, warm camel, and olive khaki.', hex: '#A66A54' },
  { id: 'dark', label: 'Dark', desc: 'Deep espresso and tailored charcoal.', hex: '#302824' },
  { id: 'any', label: 'Any Color', desc: 'Show the strongest matches across all palettes.', hex: 'linear-gradient(135deg,#F3EFE8,#C99D98,#302824)' },
];

const studioState = {
  step: 1,
  occasion: null,
  style: null,
  color: null,
};

function findMatchedProducts() {
  const scored = PRODUCTS.map((p) => {
    let score = 0;
    const occMatch = p.occasions.includes(studioState.occasion);
    const styMatch = p.styles.includes(studioState.style);
    const colMatch = studioState.color === 'any' || p.colorFamily === studioState.color;

    if (occMatch) score += 4;
    if (styMatch) score += 3;
    if (colMatch) score += 2;
    if (occMatch && styMatch && colMatch) score += 3;

    return { product: p, score, isExact: occMatch && styMatch && colMatch };
  })
    .filter((entry) => entry.score >= 4)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, 8);
}

function renderStudio() {
  const shell = document.getElementById('style-studio-shell');
  if (!shell) return;

  const progressPct = (studioState.step / 4) * 100;

  if (studioState.step === 1) {
    shell.innerHTML = `
      <div class="studio-progress">
        <span class="kicker" style="margin:0;">Step 1 of 4 &middot; Occasion</span>
        <div class="studio-progress-bar"><div class="studio-progress-fill" style="width:${progressPct}%;"></div></div>
      </div>
      <h2 class="section-title" style="font-size:1.8rem;">Where are you dressing for?</h2>
      <p style="color:var(--text-muted); margin-top:0.35rem;">Select the occasion that best anchors your look.</p>
      <div class="studio-choice-grid">
        ${OCCASIONS.map(
          (o) => `
          <button type="button" class="studio-choice-card ${studioState.occasion === o.id ? 'is-selected' : ''}" data-pick-occasion="${o.id}">
            <span class="studio-choice-title">${escapeHtml(o.label)}</span>
            <span class="studio-choice-desc">${escapeHtml(o.desc)}</span>
          </button>
        `
        ).join('')}
      </div>
      <p class="form-error" id="studio-error"></p>
      <div class="studio-nav-row">
        <span></span>
        <button type="button" class="btn btn-primary" id="studio-next-btn">Continue to Style</button>
      </div>
    `;
  } else if (studioState.step === 2) {
    shell.innerHTML = `
      <div class="studio-progress">
        <span class="kicker" style="margin:0;">Step 2 of 4 &middot; Personal Style</span>
        <div class="studio-progress-bar"><div class="studio-progress-fill" style="width:${progressPct}%;"></div></div>
      </div>
      <h2 class="section-title" style="font-size:1.8rem;">Choose your aesthetic mood</h2>
      <p style="color:var(--text-muted); margin-top:0.35rem;">How would you like the silhouette to feel?</p>
      <div class="studio-choice-grid">
        ${STYLES.map(
          (s) => `
          <button type="button" class="studio-choice-card ${studioState.style === s.id ? 'is-selected' : ''}" data-pick-style="${s.id}">
            <span class="studio-choice-title">${escapeHtml(s.label)}</span>
            <span class="studio-choice-desc">${escapeHtml(s.desc)}</span>
          </button>
        `
        ).join('')}
      </div>
      <p class="form-error" id="studio-error"></p>
      <div class="studio-nav-row">
        <button type="button" class="btn btn-secondary" id="studio-prev-btn">Back</button>
        <button type="button" class="btn btn-primary" id="studio-next-btn">Continue to Color</button>
      </div>
    `;
  } else if (studioState.step === 3) {
    shell.innerHTML = `
      <div class="studio-progress">
        <span class="kicker" style="margin:0;">Step 3 of 4 &middot; Color Palette</span>
        <div class="studio-progress-bar"><div class="studio-progress-fill" style="width:${progressPct}%;"></div></div>
      </div>
      <h2 class="section-title" style="font-size:1.8rem;">Select your preferred palette</h2>
      <p style="color:var(--text-muted); margin-top:0.35rem;">Pick a tonal family to refine your edit.</p>
      <div class="studio-choice-grid">
        ${COLORS.map(
          (c) => `
          <button type="button" class="studio-choice-card ${studioState.color === c.id ? 'is-selected' : ''}" data-pick-color="${c.id}">
            <span class="studio-color-dot" style="background:${c.hex};"></span>
            <span class="studio-choice-title">${escapeHtml(c.label)}</span>
            <span class="studio-choice-desc">${escapeHtml(c.desc)}</span>
          </button>
        `
        ).join('')}
      </div>
      <p class="form-error" id="studio-error"></p>
      <div class="studio-nav-row">
        <button type="button" class="btn btn-secondary" id="studio-prev-btn">Back</button>
        <button type="button" class="btn btn-primary" id="studio-next-btn">Discover Your Look</button>
      </div>
    `;
  } else {
    const occLabel = OCCASIONS.find((o) => o.id === studioState.occasion)?.label || '';
    const styLabel = STYLES.find((s) => s.id === studioState.style)?.label || '';
    const colLabel = COLORS.find((c) => c.id === studioState.color)?.label || '';
    const matches = findMatchedProducts();

    shell.innerHTML = `
      <div class="studio-progress">
        <span class="kicker" style="margin:0;">Step 4 of 4 &middot; Your ELORA Look</span>
        <div class="studio-progress-bar"><div class="studio-progress-fill" style="width:100%;"></div></div>
      </div>
      <div class="section-header-row" style="margin-bottom:var(--space-6);">
        <div>
          <h2 class="section-title" style="font-size:1.9rem; margin-bottom:0.35rem;">Curated for You</h2>
          <p style="color:var(--text-muted); font-size:0.95rem;">
            Selection: <strong>${escapeHtml(occLabel)}</strong> &middot;
            <strong>${escapeHtml(styLabel)}</strong> &middot;
            <strong>${escapeHtml(colLabel)}</strong>
          </p>
        </div>
        <div style="display:flex; gap:0.75rem; flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary btn-sm" id="studio-prev-btn">Refine Palette</button>
          <button type="button" class="btn btn-primary btn-sm" id="studio-reset-btn">Reset Selection</button>
        </div>
      </div>
      <div class="product-grid">
        ${matches
          .map(({ product, isExact }) =>
            renderProductCard(product, isExact ? 'Exact Match' : 'Recommended')
          )
          .join('')}
      </div>
    `;
  }

  updateHeaderCounts();
}

document.addEventListener('DOMContentLoaded', () => {
  const shell = document.getElementById('style-studio-shell');
  if (!shell) return;

  renderStudio();

  shell.addEventListener('click', (e) => {
    const occ = e.target.closest('[data-pick-occasion]');
    if (occ) {
      studioState.occasion = occ.getAttribute('data-pick-occasion');
      renderStudio();
      return;
    }

    const sty = e.target.closest('[data-pick-style]');
    if (sty) {
      studioState.style = sty.getAttribute('data-pick-style');
      renderStudio();
      return;
    }

    const col = e.target.closest('[data-pick-color]');
    if (col) {
      studioState.color = col.getAttribute('data-pick-color');
      renderStudio();
      return;
    }

    if (e.target.closest('#studio-next-btn')) {
      const err = document.getElementById('studio-error');
      if (studioState.step === 1 && !studioState.occasion) {
        if (err) err.textContent = 'Please select an occasion to continue.';
        return;
      }
      if (studioState.step === 2 && !studioState.style) {
        if (err) err.textContent = 'Please select a personal style to continue.';
        return;
      }
      if (studioState.step === 3 && !studioState.color) {
        if (err) err.textContent = 'Please choose a preferred color palette.';
        return;
      }
      studioState.step = Math.min(4, studioState.step + 1);
      renderStudio();
      shell.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    if (e.target.closest('#studio-prev-btn')) {
      studioState.step = Math.max(1, studioState.step - 1);
      renderStudio();
      return;
    }

    if (e.target.closest('#studio-reset-btn')) {
      studioState.step = 1;
      studioState.occasion = null;
      studioState.style = null;
      studioState.color = null;
      renderStudio();
    }
  });
});
