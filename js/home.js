/**
 * ELORA — Homepage Controller
 */
import { PRODUCTS } from './products.js';
import { renderProductCard, updateHeaderCounts } from './main.js';

document.addEventListener('DOMContentLoaded', () => {
  const editGrid = document.getElementById('home-elora-edit');
  const arrivalsGrid = document.getElementById('home-new-arrivals');

  if (editGrid) {
    // Showcase the 4 signature bestseller photography pieces
    const featuredIds = ['elr-001', 'elr-005', 'elr-009', 'elr-013'];
    const featured = featuredIds
      .map((id) => PRODUCTS.find((p) => p.id === id))
      .filter(Boolean);
    editGrid.innerHTML = featured.map((p) => renderProductCard(p)).join('');
  }

  if (arrivalsGrid) {
    const newArrivals = PRODUCTS.filter((p) => p.isNewArrival).slice(0, 4);
    arrivalsGrid.innerHTML = newArrivals.map((p) => renderProductCard(p)).join('');
  }

  updateHeaderCounts();
});
