# SHELF. — System Architecture & Technical Handover Document
> **Project:** SHELF. (Luxury Streetwear & Creator Drops Studio)  
> **Brand Lock:** Strictly **SHELF.** (Wordmark: `SHELF.`)  
> **Repository:** `git@github.com:aiboys016-boop/shelf.git` (`main`)  
> **Production Live URL:** [https://shelf-store.uniquedigit-hub.workers.dev/](https://shelf-store.uniquedigit-hub.workers.dev/)  
> **Wishlink Portal:** [https://shelf-store.uniquedigit-hub.workers.dev/wishlink](https://shelf-store.uniquedigit-hub.workers.dev/wishlink)  
> **Drops Studio (Admin):** [https://shelf-store.uniquedigit-hub.workers.dev/admin](https://shelf-store.uniquedigit-hub.workers.dev/admin)

---

## 1. Executive Summary & Core Motive

### 1.1 The Vision
**SHELF.** bridges the gap between high-end luxury fashion aesthetics (inspired by Pink Rain, Zara, and Minimalist Streetwear) and the high-converting affiliate mechanics of **Wishlink**, **Meesho**, **Myntra**, and **Amazon**.

Typical Indian affiliate curation websites suffer from visual clutter, confusing WhatsApp redirects, slow page loads, and messy links. SHELF. solves this with:
1. **Ultra-Clean, Anti-Clutter UI:** Airy, modern typography (Playfair Display + Inter), subtle 3D perspective tilt, curated color palettes, and zero prototype fluff.
2. **0 MB Server Storage Media Architecture:** Zero video or image hosting burden on the hosting server. All media streams dynamically via external marketplace CDNs (Meesho, Myntra, Cloudflare Stream, Wishlink CDN).
3. **1-Tap Direct Marketplace Checkout:** No forced intermediaries. Clicking a product or "Buy on Meesho ↗" immediately redirects the customer through the creator's verified affiliate link.
4. **Reel Looks with Auto-Tagged Outfits:** Video player seamlessly paired with an automated breakdown of the exact pieces worn directly underneath the video.
5. **Multi-Creator Portal:** Clean profile vanity URLs (`/wishlink?creator=shreya_fits`, `/wishlink?creator=aarav_street`) with instant live creator switching.

---

## 2. Codebase Directory Tree

```text
SHELF_STORE/
├── ARCHITECTURE.md                  # Complete architectural & technical handover
├── PRD.md                           # Original product requirement document
├── astro.config.mjs                 # Astro configuration (Tailwind, static output)
├── wrangler.toml                    # Cloudflare Pages / Workers deployment config
├── package.json                     # Scripts & dependencies
│
├── public/                          # Static public assets
│   ├── js/
│   │   └── app.js                   # Client runtime (Cart, Wishlist, 3D Tilt, Filters, Sort)
│   ├── images/
│   │   ├── women/                   # Curated women collection visuals
│   │   ├── men/                     # Curated men collection visuals
│   │   └── cat/                     # Category highlight visuals
│   └── _headers                     # Security headers & CSP (allowing marketplace CDNs)
│
└── src/
    ├── layouts/
    │   └── Layout.astro             # Global HTML shell, SEO, font links, and CSP
    │
    ├── pages/
    │   ├── index.astro              # Main Storefront: Luxury eCommerce catalog & Discovery
    │   ├── wishlink.astro           # Creator Drops & Reel Looks (Mounts WishlinkStorefront)
    │   ├── admin.astro              # Drops Studio: Ingest new drops, AI classifier, live sync
    │   ├── shop.astro               # Full catalog browsing & deep category filters
    │   ├── deals.astro              # Curated deals vault & discount leaders
    │   ├── product/[id].astro       # Dynamic single product page with 3D turntable
    │   ├── men/index.astro          # Dedicated men's streetwear drop page
    │   └── women/index.astro        # Dedicated women's couture drop page
    │
    ├── components/
    │   ├── WishlinkStorefront.astro # Core Wishlink portal (Grid, Reels, Creator Bio, Sync)
    │   ├── ProductCard.astro        # 3D Tilt card with specular glare, badges & actions
    │   ├── Hero.astro               # Main storefront luxury hero stage
    │   ├── Navbar.astro             # Global navigation bar with cart & wishlist counters
    │   ├── Footer.astro             # Global footer with brand links & studio shortcuts
    │   ├── CartDrawer.astro         # Slide-over shopping bag with WhatsApp COD
    │   └── QuickViewModal.astro     # Instant product detail modal
    │
    └── services/
        └── catalog.js               # Central Catalog Engine (Products, Reels, Creators, Platforms)
```

---

## 3. Architecture & Data Flow

```mermaid
graph TD
    A[Admin Drops Studio /admin] -->|Publish / Toggle / Delete| B[Local Storage Override 'self_admin_overrides_v1']
    C[Catalog Engine src/services/catalog.js] -->|Static Fallback + Products| D[Server-Side Render Astro SSG]
    B -->|Client Hydration Sync| E[Wishlink Storefront /wishlink]
    B -->|Client Hydration Sync| F[Main Storefront /]
    D -->|HTML + Safe JSON Registry| E
    D -->|HTML + Safe JSON Registry| F
    G[External Marketplace CDNs] -->|0 MB Server Bandwidth| E
    G -->|Videos: Wishlink CDN / Images: Meesho| F
    E -->|1-Tap Direct Click| H[Meesho / Myntra / Amazon Affiliate Target]
```

### 3.1 Data Flow Principles
1. **Server-Side Pre-Rendering (SSG):** All products from `src/services/catalog.js` are statically rendered during `astro build`. This guarantees **instant first paint** and 100/100 Lighthouse performance.
2. **Client-Side Live Overrides:** 
   - New items created or edited in `/admin` are stored under `localStorage.getItem('self_admin_overrides_v1')`.
   - On page load, `WishlinkStorefront.astro` reads these overrides and dynamically prepends new drops into the product grid, adjusts live prices, or hides deleted pieces in real-time without requiring a rebuild.
3. **Zero-Storage Media Streaming:**
   - Video sources link directly to high-speed CDN endpoints (`https://videos.wishlink.com/...` or Cloudflare Stream).
   - Images link directly to marketplace CDNs (`https://images.meesho.com/...`, `https://assets.myntassets.com/...`).
   - The hosting server (Cloudflare Workers) incurs zero storage costs and zero video bandwidth overhead.

---

## 4. Key Functional Modules

### 4.1 Main Storefront (`src/pages/index.astro`)
- **Route:** `/`
- **Features:**
  - **Hero & Marquee:** Curated luxury brand statement (*"Curated Couture & Creator Drops"*).
  - **Shop by Category Circles:** Circular quick-shop icons pointing to gender/category edits.
  - **Deals of the Day Rail:** Live countdown timer that resets at midnight, auto-calculating highest discount drops with 1-tap *"Add to Bag"*.
  - **Curated Spaces:** Visual editorial cards for *"Women Haute Edit"*, *"Y2K Baby Tees"*, and *"Winter Atelier"*.
  - **The Edit Product Grid:** Filter pills (*All Picks*, *Dresses*, *Tops*, etc.) and multi-criteria sort dropdown (*Featured*, *Price: Low → High*, *Price: High → Low*, *Discount*, *Rating*).
  - **Interactive Features:** 3D perspective tilt cards with specular light reflections (`public/js/app.js`).

### 4.2 Wishlink Creator Storefront (`src/components/WishlinkStorefront.astro`)
- **Route:** `/wishlink`
- **Features:**
  - **Creator Bio Strip:** Displays creator avatar, verified badge, name, Instagram handle, and follower count. Features a built-in **Creator Switcher** dropdown for quick testing between creators.
  - **Cleaned Clutter:** Removed hardcoded tags, fluff banners, and redundant WhatsApp buttons.
  - **Dynamic Filter Pills:** Clean category chips derived automatically from active products + curated presets (*All Drops*, *🎬 Reel Looks*, *Under ₹499*, *60%+ Off*).
  - **Luxury 4-Column Drops Grid:** High-resolution product cards with discount badges, partner badges, and direct marketplace checkout buttons.
  - **Reel Looks with Auto-Tagged Outfits:**
    - Selecting *"🎬 Reel Looks"* displays the vertical video player.
    - **Directly beneath the video**, all tagged outfits worn in that video are dynamically listed with image, category, live price, discount, and direct **"Buy on Meesho ↗"** buttons.
    - Selecting other reels from the thumbnail strip smoothly switches the video and instantly updates the tagged outfit breakdown below.

### 4.3 Drops Studio & Admin Panel (`src/pages/admin.astro`)
- **Route:** `/admin`
- **Features:**
  - **Smart AI Auto-Classifier:** Pasting any marketplace URL or raw title auto-detects the category, gender, estimated MRP, and product code.
  - **Publish Drop:** Ingests any drop with a custom title, category, price, MRP, CDN image URL, affiliate URL, and assigned creator.
  - **Live Table:** Full product table with search input, category dropdown, gender scope buttons (*All Drops*, *Men*, *Women*), live toggle switch, and delete actions.
  - **Instant Storefront Synchronization:** Automatically pushes updates to `self_admin_overrides_v1` in `localStorage`.

---

## 5. Multi-Creator Architecture

Creators are registered in `src/services/catalog.js` under `CREATOR_PROFILES`:
- `shreya_fits`: Shreya Malhotra (Streetwear & thrift aesthetics, 18.4K followers)
- `aarav_street`: Aarav Mehta (Men oversized drip & boot aesthetics, 45.2K followers)
- `malvikasitlani`: Malvika Sitlani (Building MASIC, 32.1K followers)
- `shelf_official`: SHELF. Official (Editorial Collective, 120K followers)

### How Multi-Creator Routing Works:
1. **Vanity URL Parameter:** Visitors access `/wishlink?creator=<handle>`.
2. **Automatic Header Hydration:** The bio strip, avatar, and Instagram link automatically adjust to the active creator.
3. **Reel Prioritization:** When a creator is active, their specific reels are sorted to the very front of the reel showcase.
4. **Creator Switcher:** The on-page dropdown allows users to preview other creator storefronts instantly.

---

## 6. Affiliate Link & Partner Detection Engine

The system features an automated affiliate platform detector (`detectPlatform` in `catalog.js` & `detectPlatformJS` in client scripts):

| URL Pattern | Detected Platform | Button Label | Badge Style |
| :--- | :--- | :--- | :--- |
| `*meesho*` | Meesho | `Buy on Meesho ↗` | Pink badge (`#E8455A`) |
| `*myntra*` | Myntra | `Shop on Myntra ↗` | Red badge (`#DC2626`) |
| `*amazon*` / `*amzn*` | Amazon | `Buy on Amazon ↗` | Amber badge (`#D97706`) |
| `*ajio*` | Ajio | `Shop on Ajio ↗` | Dark slate badge |
| Other / Fallback | Partner | `Shop on Partner ↗` | Dark neutral badge |

Clicking either the product card image or the CTA button opens the target affiliate link in a new tab (`target="_blank" rel="noopener noreferrer"`), ensuring seamless conversion tracking.

---

## 7. Zero-Storage Video & CDN Guidelines

When transitioning from sample/prototype items to production creator uploads:
1. **Never upload video MP4s directly into the Astro git repository.** This keeps repository clones fast and avoids Cloudflare file limits.
2. **Recommended Video Hosting Options:**
   - **Cloudflare Stream / R2:** Zero egress fees, instant HLS streaming.
   - **Supabase Storage:** Direct bucket upload with public CDN URLs (Supabase is already connected in this codebase).
   - **External CDN (e.g. Wishlink CDN / Cloudinary):** Paste the public MP4 URL directly into the reel object.
3. **Product Images:** Paste the direct marketplace CDN URL (`https://images.meesho.com/...`). Content Security Policy (CSP) in `public/_headers` is pre-configured to allow images and media from all partner CDNs.

---

## 8. Deployment & Operational Runbook

### Build Command:
```bash
npm run build
```
Generates 61 optimized static pages in `dist/`.

### Deployment Command:
```bash
npx wrangler pages deploy dist --project-name shelf-store
```
Deploys directly to Cloudflare Pages (part of Cloudflare Workers).

### Environment & Keys:
- Supabase credentials and environment variables are defined in `.env`.
- Live deployment endpoint: `https://shelf-store.uniquedigit-hub.workers.dev`.
