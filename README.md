# ELORA — Women's Fashion E-Commerce Platform

ELORA is a modern, editorial women's fashion e-commerce website built strictly with **HTML5**, **CSS3**, and **vanilla JavaScript (ES6+)**—with zero frontend frameworks or CSS libraries.

> *"Fashion is not just what you wear. It is how you express yourself."*

---

## Features

- **Editorial Storefront (`index.html`)**: Announcement bar, sticky responsive header, full-width campaign hero, shop-by-category cards, *The ELORA Edit*, *New Arrivals*, brand philosophy editorial, Style Studio preview, and newsletter validation.
- **Shop All & New Arrivals (`shop.html`)**: Multi-category filtering (`Dresses`, `Tops`, `Co-ord Sets`, `Outerwear`), collection filtering, keyword search, price/alphabetical/newest sorting, live product counts, and empty states.
- **Collections (`collections.html`)**: Four curated seasonal chapters (*The Everyday Linen Edit*, *Atelier Tailored*, *Soirée & Evening*, *Festive Heritage*).
- **Product Details (`product.html`)**: Multi-image gallery switcher, size & color selection with validation, quantity stepper, Size Guide modal, Fabric & Care accordions, Related Products, and Recently Viewed history.
- **ELORA Style Studio (`style-studio.html`)**: 4-step interactive outfit discovery experience matching garments by Occasion, Personal Style, and Color Palette.
- **Wishlist (`wishlist.html`) & Shopping Bag (`cart.html`)**: Persistent `localStorage` state, live header item counters, move-to-bag workflow, quantity controls, and deterministic PKR totals (PKR 350 shipping, complimentary on orders over PKR 10,000).
- **Checkout (`checkout.html`) & Account (`login.html`)**: Front-end prototype checkout with validation, Cash on Delivery / Bank Transfer display options, generated order reference (`ELR-XXXXXX`), and simulated Sign In / Create Account screens.
- **About (`about.html`) & Contact / FAQ (`contact.html`)**: Brand storytelling, validated contact inquiry form, and interactive FAQ accordion.

---

## Technology Stack

- **HTML5** (Semantic landmarks, accessible ARIA labels, multi-page static architecture)
- **CSS3** (Custom properties, CSS Grid, Flexbox, mobile-first media queries, subtle transitions)
- **Vanilla JavaScript (ES6+)** (Native ES Modules, DOM manipulation, `localStorage`, form validation)

---

## Project Structure

```text
ELORA/
├── index.html, shop.html, collections.html, product.html
├── style-studio.html, wishlist.html, cart.html, checkout.html
├── about.html, contact.html, login.html
├── css/
│   ├── style.css
│   ├── components.css
│   └── responsive.css
├── js/
│   ├── products.js, storage.js, validation.js, main.js
│   ├── home.js, shop.js, collections.js, product.js
│   ├── style-studio.js, wishlist.js, cart.js, checkout.js
│   └── contact.js, auth.js
├── assets/
│   ├── images/
│   ├── icons/
│   └── logo/
├── vercel.json
└── README.md
```

---

## Running Locally

Because the site uses native ES6 Modules (`<script type="module">`), serve the folder over a local HTTP server:

```bash
# Option 1: Using any static server (no build required)
npx serve .

# Option 2: Using VS Code Live Server extension
# Right-click index.html -> "Open with Live Server"
```

---

## Deploying via GitHub & Vercel

1. **Push to GitHub**:
   ```bash
   git init
   git add .
   git commit -m "Initial ELORA women's fashion website"
   git branch -M main
   git remote add origin https://github.com/<your-username>/elora-fashion.git
   git push -u origin main
   ```
2. **Deploy on Vercel**:
   - Log in to [Vercel](https://vercel.com) and click **Add New Project**.
   - Import your `elora-fashion` GitHub repository.
   - If deploying purely statically: set **Framework Preset** to **Other**, leave **Build Command** empty, and set **Output Directory** to `.`.
   - Click **Deploy**. Your site will be live across all `.html` routes.

---

## Academic Prototype Note

Checkout payments, order references, and user accounts operate strictly client-side (`localStorage`) for academic front-end demonstration and are not connected to a live backend or payment gateway.
