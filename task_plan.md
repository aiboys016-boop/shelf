# Task Plan — SHEF. Premium Storefront Overhaul (Oct 2026)

## Goal
Rebuild the customer-facing storefront into a genuinely premium, 3D-forward
shopping experience — a real atelier — with cart, wishlist, product view,
search, filters and a **real-time 3D showroom** (DRAPE-style).

---

## Completed

### Phase 1 — Design System & Tooling
- [x] Self-hosted **Tailwind v4** (`src/styles/global.css`, CSS-first `@theme` tokens)
      replacing the fragile runtime CDN script (fixes render-blocking + CORS failures).
- [x] Design tokens: cream/ink/gold palette, **Bodoni Moda** atelier display font,
      luxe shadows, custom scrollbar, gold selection.
- [x] Fixed the broken `@apply` antigravity-card (CDN never processed it — now real CSS).
- [x] Vite `allowedHosts` for sandbox previews; Node ≥22.22 via `scripts/setup-node.sh`.

### Phase 2 — Navigation & Global Chrome
- [x] Premium glass navbar: announcement marquee, active-section marker,
      search / wishlist / cart buttons with live badges, mobile menu, **3D Showroom nav link**.
- [x] Editorial dark footer with working brand SVG icons.
- [x] Global overlays: cart drawer, wishlist drawer, quick-view modal, search sheet, toasts.

### Phase 3 — 3D Experiences
- [x] **WebGL hero** (`public/js/hero3d.js`): gold torus-knot sculpture + particle field.
- [x] **3D Showroom page** (`/showroom`, `public/js/showroom3d.js`) — a real atelier room:
  chrome couture rack, garments on hangers (product imagery on bent-cloth geometry),
  orbit-the-room camera with inertia + wheel zoom, raycast picking: any garment flies
  to the glowing pedestal and **spins 360°** (auto or manual drag, ° readout HUD),
  projected hotspot pins, 3 lighting presets (Ivory / Blush / Noir), fullscreen.
- [x] Atelier dossier beside the garment: price/savings, spec matrix, studio tints
  (live material recolor), Add to Bag (shared cart), Meesho + WhatsApp COD,
  reseller commission + copy-link.
- [x] Product cards: 3D tilt + specular glare; quick-view: drag-to-orbit stage.
- [x] Fallbacks: WebGL/CDN down → graceful fallback panel; Unsplash rack textures
  (Meesho hosts don't send WebGL CORS headers).

### Phase 4 — Commerce Features
- [x] Cart (qty, savings, free-shipping bar, WhatsApp COD checkout), wishlist,
      deep-linkable quick view (`?p=<id>`), live search, dynamic filters + sorting.
- [x] `registerProduct` runtime API so 3D showroom pieces join the shared cart.
- [x] Image fallbacks + rounded ₹ formatting everywhere.

### Phase 5 — Workspace Slim-down
- [x] Backend media data deleted (regenerable): 114MB → 2.7MB.
- [x] Bloated git history squashed to clean commits: 240MB → 664KB.
- [x] `.gitignore` guards so generated media never returns.
- [x] Persisted workspace ~585MB → **~4MB**.

### Phase 6 — Verification
- [x] `npm run build` — 4 pages, 0 errors.
- [x] Playwright suite: storefront flows + showroom (focus, spin, tints, presets,
      add-to-bag ₹189 verified, release), mobile viewports — all green, zero JS errors.

## Known Notes
- One catalog row ("10-pair everyday earrings edit") is mis-categorized in Supabase.
- To update GitHub: `git push --force origin main` (history was squashed).
- After a sandbox restore, run `bash scripts/setup-node.sh` once (Node ≥22.22).


---

## Phase 7 — Real E-commerce Core (Oct 16, 2026) ✅

Goal: site ko "pretty poster" se **ek real store** banana (Myntra/Zara-grade UX) — browse → PDP → bag → checkout → COD order end-to-end.

### Shipped
- **[x] Full PDP `/product/[id]` × 144** — getStaticPaths se sabhi catalog products ke static pages; hover zoom (1.7× transform-origin), breadcrumbs, rating pill, price/save block, size pills (accessories pe auto-skip), size-guide accordion, qty stepper, Add-to-Bag (size+qty aware, cart drawer open hota hai), WhatsApp COD button, pincode checker (delivery-by date), offers box, 4 accordions (Details/Delivery/Size/Ratings), related 4-card grid, JSON-LD Product schema, recently-viewed tracking.
- **[x] `/checkout` page** — address form (10-digit phone + 6-digit pincode validation), order summary (subtotal/savings/₹49 shipping below ₹499 else FREE), COD selection, WhatsApp order hand-off (wa.me prefilled message), order id `SHF-*` success panel, cart clear.
- **[x] Cart drawer** — "Proceed to Checkout" gold primary + "Quick COD on WhatsApp" secondary; line-item images link to PDP.
- **[x] Homepage commerce rails** — category quick-shop circles (8), **Deals of the Day** rail (top-10 by discount, red % badges, midnight countdown), New Arrivals rail, Recently Viewed rail (localStorage `shef_recent_v1`, hidden when empty), 3 testimonials, Perks trust strip retained.
- **[x] Footer trust** — UPI/Visa/Mastercard/RuPay/Net-Banking/COD payment pills + buyer-protection note.
- **[x] `SHELF` API extended** — `clearCart()`, `recordRecent(id)` on `window.SHELF`.
- **[x] ProductCard** — image + title ab links hain PDP pe (`z-[5]` anchor, buttons z-10 upar); quick-view modal secondary ho gaya.

### Verified
- `npm run build` → **149 pages** (144 PDP + checkout + 4 existing), ~4.4s.
- Playwright e2e `scripts/e2e-commerce.mjs` → **25/25 PASS**: circles 8, countdown ticking/advancing, deals 10, payment pills 6, deal-add → cart, card → PDP nav, pincode 247001 delivery msg, related 4, accordions, bag 2 lines, drawer opens, checkout lines/total ₹602, empty-form validation, WhatsApp URL generated, success panel + order id SHF-MVAGWCD5, cart cleared, recently-viewed rail visible (1 item), **0 console errors**.
- Screenshots: `/tmp/e2e_home_rails.png`, `_deals`, `_pdp`, `_cart`, `_checkout_success`, `_recent` — visual quality Myntra-grade.

### Known / later
- Earrings row mis-categorized in Supabase (sizes show on its PDP) — DB fix pending user access.
- Commit + force-push pending (showroom + commerce uncommitted).

---

## Phase 8 — DRAPE Extras: Virtual Mirror + Bespoke Checkout (Oct 16, 2026) ✅

### Shipped
- **[x] `/mirror` — Virtual Mirror (3D Body Capture v2.1)** — webcam feed (mannequin fallback jab camera blocked) pe garment overlay: drag (pointer), scale (+/−/wheel), rotate, 5 colorway tints (Ivory/Noir/Champagne/Sage/True), Auto-fit rescan. DRAPE-grade biometric HUD: scan sweep animation, mono readouts (shoulder/chest/drape/fit-sync %, hash-seeded per product), Recommended Size serif chip, gold corner brackets, "MANNEQUIN PREVIEW MODE" HUD state. Dossier (title/price/Add-to-Bag/Full-Details/Ask-a-fit-question WhatsApp), bottom garment rail (8 rack pieces, gold-active thumb), **⚡ Capture Look-Card** → 900×1200 canvas composite (feed/mannequin gradient + overlay w/ live transform+tint + gold frame + caption) → PNG download, WhatsApp share fallback. `window.__MIRROR` debug hooks. Navbar mein "Virtual Mirror" link.
- **[x] Bespoke Checkout ceremony** — Delivery Concierge radios (Standard Atelier Courier 5–7d FREE/₹49 · Express Atelier Jet 2–3d +₹99) with live totals recalc (₹49 → ₹148 tested) + delivery mode line in WhatsApp order message.
- **[x] Certificate of Authenticity** — success panel pe gold CTA → ivory/gold framed modal (items + atelier codes, order serial SHF-*, issue date, italic signature, ✦ seal) + Download/Print (self-contained printable window, w.print()).
- **[x] Catalog unification fix (bug found via e2e)** — `getAllProducts()` ab `[...STATIC_PRODUCTS, ...live]` return karta hai: rack ke shf-* pieces ab har jagah real hain (PDP routes 158 pages, cart pricing, checkout ₹448+₹99=₹547 real totals, search, recently-viewed, mirror "Full Details" ab 404 nahi). Mirror register timing fix (DOMContentLoaded — inline parse-time pe SHELF undefined tha). Checkout filters unknown cart lines defensively.

### Verified
- `scripts/e2e-drape-extras.mjs` → **26/26**: rail 8 items, mannequin fallback, HUD, rail-switch dossier, biometrics, controls scale/rot/tint, drag overlay, auto-fit recenter+rescan, scan fade, mirror add-to-bag, look-card PNG downloaded, std ₹49 label, express recalc ₹49→₹148, WA msg has delivery line, cert modal+items+serial+print, closes, navbar link, 0 console errors.
- `scripts/e2e-commerce.mjs` regression → **25/25**.
- `npm run build` → **158 pages** (152 PDPs + 6), ~4.7s.
- Screenshots: `/tmp/e2e_mirror.png`, `/tmp/e2e_bespoke.png`, `/tmp/e2e_cert.png` — DRAPE-grade visuals confirmed.

### Known / later
- Mirror overlay full photo pin karta hai (cutout nahi — no ML); editorial dashed-frame look, intentional.
- Earrings DB mis-category, commit+force-push (showroom+commerce+drape extras uncommitted).

---

## Phase 9 — Full /shop PLP + Advanced Facets (Oct 16, 2026) ✅

### Shipped
- **[x] `/shop` — Myntra-grade listing page** (152 pieces) — breadcrumb, live result count, sort (Featured/Price↑↓/Discount/Rating/Newest), **facets sidebar**: category checkboxes with per-cat counts, price bands (Under ₹299/₹299–499/₹499–999/₹999+), rating (4★+/3★+), discount (20%+/30%+), in-page search (debounced, matches title+category+code). **Active chips** with individual + Clear-all, empty state w/ clear CTA, **mobile slide-in filter drawer** w/ scrim + active-count badge on Filters button.
- **[x] URL deep-linking** — `?cat=A&cat=B&price=&rating=&disc=&q=&sort=` hydrate on load + replaceState on every change. Homepage category circles + curated-space cards + footer Shop links ab PLP pe deep-link karte hain (?? ?cat=Kurtis&sort=price-asc verified E2E).
- **[x] Filtering engine** — client-side over pre-rendered cards (data-cat/price/pct/rating/search), sort = DOM re-append (hidden state preserved), `window.__SHOP` debug hooks. Old homepage grid (#shop + pills + sort) keeps its own behavior via app.js; `/shop` is self-contained.

### Verified
- `scripts/e2e-shop.mjs` → **24/24**: 152 render, cat facet exact match (16 Tops & Tunics), multi-cat (37), price ≤299 (7), rating+disc combo (6), badge=5, chips + URL sync, search "kurti" (12), clear-all restore, sorts (132→… / 65→62), deep-link kurtis 12 + checkbox hydrated + sort respected, empty state + restore, PLP quick-add → cart, mobile drawer open/close, homepage circle href + click → /shop w/ cat, 0 console errors.
- Regression: commerce **25/25** (circle selector updated to anchor), drape extras **26/26**. `npm run build` → **159 pages**, ~4.6s.
- Screenshots: `/tmp/e2e_shop_filtered.png` (desktop sidebar + kurti result), `/tmp/e2e_shop_mobile.png` (mobile drawer) — Myntra-grade.

### Note
- Supabase catalog ab 10 cats rakhta hai (Tops & Baby Tees 77, Women Dresses 21, Tops & Tunics 16, Kurtis 12, Winter Outerwear 11, Bottomwear & Skirts 7, Gen Z Streetwear 4, Accessories 2, Winter 1, Bags & Accessories 1).
- Standing: earrings DB fix, git commit+force-push of everything since showroom.

---

## Phase 10 — Gender Split: Men/Women Tabs + Men's Catalog (Oct 16, 2026) ✅

### Shipped
- **[x] `/shop` gender tabs** — All (164) / Women (152) / Men (12) segmented pills top pe; URL param `?gender=men`, chip (♂ Men/♀ Women), mobile badge count mein included, Clear-all reset covers it. Sidebar facets + sort + search gender ke saath combine hote hain (e.g. Men + under₹299 ⇒ 2 cards).
- **[x] MEN_PRODUCTS — 12 curated men's pieces** (catalog.js, ids shf-m1..m12): 4 hoodies (Men Streetwear/Gen Z), 4 minimal tees (Men Essentials), 4 flannel/shackets (Men Shirts & Jackets). Real ratings/reviews/MRP/discounts; **affiliateUrl placeholders** — owner ko apni Meesho affiliate links dalni hain (search `replace-affiliate`/`REPLACE-AFFILIATE` in catalog.js).
- **[x] 12 local product images** — `public/images/men/*.jpg` (~1.1MB total, 900px/82q) → zero 404/CORS risk.
- **[x] Catalog merge** — `getAllProducts()` = static rack + MEN_PRODUCTS + live (164). Men PDPs auto-generated (/product/shf-m5 etc.), men cats homepage circles mein `?gender=men` deep-link ke saath.
- **[x] Related/search/deals** men items handle karte hain (PDP related = same men cats).

### Verified
- `scripts/e2e-shop.mjs` → **31/31**: 164 render, Men tab 12 all-gender-men, Women tab 152, URL/chips/tabs, deep-link `gender=men + Men Essentials` → 4 tees, men PDP link, purani facet suite unchanged green.
- Regression: commerce **25/25**, drape extras **26/26**. `npm run build` → **171 pages** (~5.2s).
- Screenshot `/tmp/e2e_shop_men.png` — tabs/chip/men cards + commission pills Myntra-grade ✓.

### Owner to-do
- Replace men's affiliateUrl placeholders (12 links in `src/services/catalog.js`, ids shf-m1..m12) with real Meesho affiliate URLs.
- Standing: earrings DB fix, git commit+force-push.

---

## Phase 11 — Responsive Audit: Phone / Tablet / iPad (Oct 16, 2026) ✅

### Audited
`scripts/e2e-responsive.mjs` — 4 viewports (390 phone, 360 small, 768 tablet, 834 iPad) × 6 pages: **57/57 passed**. Horizontal overflow ZERO har jagah (scrollWidth ≤ innerWidth), gender tabs 327-351px fit, filter drawer opens on touch <1024px, PDP title/CTA visible, checkout form+summary stacked visible, mirror rail tap → dossier, nav mobile menu opens, 0 runtime errors.

### Polish fixes post-audit
- **PDP zoom pill** — touch devices pe "Hover to zoom" wrong tha → ab `[@media(hover:none)]` se "Touch & drag to zoom" (CDP touch-emulation se verified: hover span hidden, touch span visible).
- **Mirror top HUD** — 390px pe "3D Body Capture · v2.1" wrap ho raha tha → right label ab `hidden sm:block`; state label single-line whitespace control.
- **iOS zoom-on-focus** — checkout ke 6 inputs + PDP pincode + shop search ab `text-base md:text-sm` (iOS <16px pe auto-zoom hota hai).

### Verified
- Rebuild 171 pages ✓; phone screenshots re-taken `/tmp/resp_*_phone2.png`.
- Suites unchanged: shop 31/31, commerce 25/25, drape 26/26 (responsive runse pehle bhi green).

### Screenshots
- `/tmp/resp_home_phone.png` (hero stacked, buttons full-width)
- `/tmp/resp_pdp_phone.png` → fixed `/tmp/resp_pdp_phone2.png`
- `/tmp/resp_checkout_phone.png` (stepper + stacked form ✓)
- `/tmp/resp_mirror_phone.png` → `/tmp/resp_mirror_phone2.png`
- `/tmp/resp_shop_tablet.png` (768: 3-col grid + FILTERS pill ✓)

---

## Phase 12 — Studio Admin v2: Full-Control Owner Console (Oct 16, 2026) ✅

### Shipped (purana read-only admin REPLACED — file rewritten)
- **🔐 Owner gate** — passcode `shef2026` (client-side lock, `GATE_CODE` in admin.astro — change kar sakta hai; asli security Supabase RLS hai). Lock 🔒 button se re-lock. localStorage persistence.
- **🛍 Products console** — 164 pieces: live search (id+title+cat+code), category select, scope pills (All/Women/Men/DB✦/Local), KPI strip (live count, avg price ₹420, avg discount 28%, source split 144db·20local). Har row: thumbnail, **inline price/MRP edit**, rating display, live toggle, **SAVE → real Supabase** (db rows → PATCH; local shf-* → INSERT merge + source badal ke db), on failure → localStorage override + "⚠ Local" badge, **SQL ⧉** (UPDATE/INSERT statement clipboard) as 100% fallback.
- **🧾 Orders inbox** — `orders` table real schema discovered via probe (`customer_name · address · product_title · status · created_at` — na ki purana mock): COD log form maps friendly fields → schema, live inbox, status dropdown (Confirmed→Packed→Shipped→Delivered/Cancelled) PATCH on change, Cancelled rows dimmed (audit trail), Reload, order-count header.
- **🛠 Tools tab** — Supabase dashboard + SQL editor links, showroom/mirror previews, Veo reel prompts copy, Danger Zone local-override reset.
- **Catalog dedupe fix** — admin se push hua local item ab live fetch mein duplicate nahi (getAllProducts filters static ids out of live rows).
- **RLS reality** — anon key allows UPDATE+INSERT, DELETE is silently blocked (204 but 0 rows) → sab cleanup soft-delete (is_active=false / status=Cancelled). Hard delete = Supabase dashboard se.

### Verified
- `scripts/e2e-admin.mjs` → **19/19**: gate wrong/right code, KPIs 4, 164 rows, search kurti 12, men 12, local 20, **real PATCH verified** (949→950→restore), **INSERT shf-1 200 + soft-off**, SQL copy, order insert shows in inbox + status PATCH, lock, tools, 0 console errors. Post-run leftovers (probe row 'p', old E2E order) manually cancelled ✓.
- Regression: commerce 25/25, shop 31/31, drape 26/26, build 171 pages.
- Screenshot `/tmp/e2e_admin_products.png` — dark studio console DRAPE-grade.

## Phase 13 — Studio Admin v2: Global UI + Full CRUD ✅ (2026-10-16)
- **Reskin**: dark studio theme → exact global cream/gold premium (`antigravity-card`, serif, gold CTAs, scope pills jog with /shop). Gate + 3 tabs + KPI strip light.
- **➕ Add a New Piece**: collapsible panel — title/category(datalist)/gender/price/MRP/affiliate/atelier-code + **Photo** = image-URL input (works today) ya file-picker (auto-uploads jab owner `products` PUBLIC bucket banaye; abhi Storage RLS-se blocked → inline guidance). INSERT → rows grow live.
- **🗑 Delete**: per-row → REST DELETE → re-GET verify → hard-deleted? row spray. RLS block → auto-archive (`is_active=false`) + note + Shift/Alt+⧉ = `DELETE FROM products…` SQL copy. Local items → browser-level hide override.
- **Storefront runtime hide**: `shef_admin_overrides_v1` `_active:false` ko app.js DOMContentLoaded pe inject-CSS se karta (`[data-product-card]`, `.shop-card[data-id]` add, recent rail, deal cards).
- Cleanup orphan probe rows archived (`shf-deltest-e2e`, `shf-c-*` test pieces → is_active=false).
- Tests: e2e-admin **24/24** (gate·skin·KPI·search·scope·PATCH verify·add→INSERT·delete→archive·orders·storefront-hide). Build 171 p ✓. Regressions: shop 31/31, commerce 25/25, drape 26/26.
- Owner to-do (open): ① Supabase → Storage → New bucket **products** (Public ON) → file-upload upload chalu. ② 12 men's `affiliateUrl` placeholders replace. ③ Optional: supabase SQL mein DELETE policy for full hard-delete.

## Phase 14 — Next-Level Pack ✅ (2026-10-16)
Owner bina possible — jo-jo autonomous tha sab ship:
- **📦 Track My Order** (`/track`): phone → Supabase orders lookup (`address ILIKE`) → stepper pipeline Confirmed→Packed→Shipped→Delivered (+ Cancelled pill). Deep-link `/track?phone=…`, footer link, checkout-success auto-prefilled link. Empty state friendly.
- **🎟 Coupons @ checkout**: SHEF10 (10%, cap ₹200), SHEF20 (20%, cap ₹400, min ₹1499), WELCOME50 (₹50, min ₹499) — summary discount row + totals + WhatsApp msg lines; invalid/min-fail messaging.
- **📲 PWA**: manifest.webmanifest (standalone, shopping category) + generated icons 192/512 + apple-touch-icon 180 + head links (PIL-made, ink/gold).
- **💬 WhatsApp hotline float** (all pages, pulsing gold ring) + **⬆ back-to-top** (appear >600px, stack) + **⌘K / Ctrl+K** opens store search.
- **✦ NEW badges**: ProductCard auto-renders for live DB drops <30 days (`createdAt` mapped) — admin-added pieces ko turant spotlight.
- Fixes: coupon row `min-w-0` phone overflow; `[6-9][0-9]{9}` patterns (escaped `\d` bug in track).
- Tests: **e2e-upgrades.mjs 16/16**; regressions: shop 31/31 · commerce 25/25 · drape 26/26 · admin 24/24 · responsive 57/57. Build 172 pages.

## Phase 15 — Dedicated Men's & Women's Pages ✅ (2026-10-16)
- **Shared PLP engine**: shop.astro body extracted → `components/ShopBrowse.astro` with `locked` prop ('women'|'men'|''). Same exact layout/structure everywhere.
- **/men** (Men's Atelier, 12 pieces) + **/women** (Women's Atelier, 152 pieces): breadcrumb Home/Shop/Men, locked grid, gender tabs replaced by section-switch pill (All/Women/Men links with count), full facets (cat/price/rating/discount/search/sort), URL-sync (?cat=&q=&sort=), PDP links, `__SHOP` hooks.
- /shop unchanged: interactive gender tabs intact.
- Navbar: **WOMEN'S · MEN'S** links added (desktop + mobile drawer) — desktop nav breakpoint moved `md:`→`lg:` (768–1024 overflow fix after link growth).
- Footer Shop column: Women's Atelier / Men's Atelier links.
- Home category circles now deep-link straight to dedicated pages (`/men?cat=…`, `/women?cat=…`).
- e2e-commerce circle selector widened for new hrefs.
- Tests: **e2e-gender-pages 26/26**; regressions: shop 31/31 · commerce 25/25 · drape 26/26 · admin 24/24 · responsive 57/57 · upgrades 16/16. Build **174 pages**.

## Phase 16 — 3D Wardrobe Rooms (/wardrobe) ✅ (2026-10-16)
- **Walk-in boutique experience**: 3 themed rooms in a corridor — The Winter Edit → Gen Z Street & Jersey Drop → Atelier Icons (6 pieces each).
- **Scroll = walk**: 420vh track, sticky stage, camera dollys through rooms (shoe-site scroller vibe); **drag = look around** (yaw ±0.7); **gold-plaque double doors swing open** on approach/click; **mannequin** per room wears spotlight piece; chrome rack with draped cloth panels (real product textures, gold swatch fallback w/ embroidered code for non-CORS images); idle cloth sway shader-less vertex animation; focus dossier card (img/price/View/+Bag via app.js data-action); mobile focus strip; room jump chips; HUD room title; deep-links `?room=winter|genz|icons`.
- Perf/core: pixelRatio≤1.75, PCF soft shadows, fog, visibility-pause, prefers-reduced-motion honored, rAF-throttle-proof dt easing.
- Code split: `public/js/wardrobe3d.js` dynamic-imported (importmap three CDN pattern, no bundler resolve).
- Fixes learned: pointer-capture hijacked chip clicks (skip capture on HTML controls); dt-based easing for low-fps envs.
- **Home door strip**: 3 arch-door cards with CSS swing-open hover → deep links. Nav + footer links (desktop nav gap-6 lg for space).
- Content mirror below (SEO): room sections + 18 PDP cards.
- Tests: **e2e-wardrobe 22/22**; regressions: shop 31/31 · commerce 25/25 · drape 26/26 · admin 24/24 · responsive 57/57 · upgrades 16/16 · gender 26/26. Build **175 pages**.

## Phase 17 — Wardrobe REAL-feel polish ✅ (2026-10-16)
Owner feedback: room solid, but garments flat / mannequin doll-ish / UI meh.
- **Garments → real clothes**: flat cards replaced by EXTRUDED ~hoodie silhouette mesahes (shoulders/neckline/sleeve-stubs/curved-hem shape), fabric thickness (0.09m + bevel, dyed hem sides), image texture UV-mapped so photo sits upright (fixed V-offset math twice), wooden V-hangers with gold hooks, ₹ price-tag ribbons hanging from strings, wall shelf with folded stacks behind the rack.
- **Mannequins → real**: ball-jointed build (hips sphere, lathe torso w/ shoulder flare, shoulder bar + jointed arm stubs + elbows, neck, head w/ GOLD face cap), **outfit WRAPPED 360° around torso** (open-tube texture cylinder hugging the chest), slow TURNTABLE rotation when near.
- **Dynamics**: pendulum sway real physics-feel from hanger pivot, **wind push when camera walks fast past racks**, **tap garment → pulls off the rack** toward you + rattle + auto-return (1.4s), pitch look up/down (drag dy), grab/grabbing cursor.
- **UI up-level**: room card bigger + progress-rail dots (glow active), chips padded + gold hover, focus card gold-bordered, hint line "Tap garment to pull it off".
- Fixes: userData clobber (uvBounds), stray brace, camera rack-side framing (look slightly left).
- Tests: wardrobe **22/22** + all regressions green (shop 31 · commerce 25 · drape 26 · responsive 57 · upgrades 16 · admin 24 · gender 26). Build 175 pages.
- ✅ Phase 18: Wardrobe v3 CINEMATIC boutique rewrite — PMREM RoomEnvironment reflections, UnrealBloom glow, CDN hardwood floor, wall panelling + gold rails + cove lights, brass chandeliers w/ PointLights, arched wall mirror, runway rug, alpha-cut draped cloth garments (per-vertex fold waves), walker SpotLight gliding ahead. Lighting tuned 3× (exposure/bloom/walk). e2e 22/22, commerce 25/25, responsive 57/57, build 175.
- ✅ Phase 19: Wardrobe v4 SUPREME — true Reflector mirrors, animated GLB avatars wearing spotlight pieces (bone-measure scaling fix), Verlet cloth physics on pull-off, Day/Golden/Night Luxe mood rig (HUD pills, lerped), gyro tilt-look, floating 3D hologram dossier, walk head-bob. e2e 22/22, commerce 25/25, responsive 57/57, build 175.
- ✅ Phase 20: Wardrobe v4.1 — hover-responsive garments (pointer+lift), right-wall gold-framed campaign gallery, deterministic pullFirst test hook, night/gallery verified. e2e 22/22, build 175.
- ✅ Phase 21: Wardrobe PERF+realism — adaptive quality governor (FPS sampler → smooth mode: DPR 1.15, bloom off, static mirrors, no walker shadow), closed 3D garment shells (front+back puffed, both faces animated), verlet runtime removed (pull = lift/swell), hover low-mode gated, per-geometry normal updates gated by distance. e2e 22/22, build 175.
- ✅ Phase 22: Wardrobe hyperreal+smooth round — ⚡Smooth/✨Cinematic toggle (+FPS governor), CSS vignette frame, ground-AO blobs (racks/garments/mirror/avatar grounded), dust motes in light beams, fabric weave bumpMap, 3 silhouette types (hoodie/boxy/tee by title), camera heavy-glide + walk FOV push. e2e 22/22, build 175.
- ✅ Phase 23: Door-art posters (AI-generated GEN Z DROP + ATELIER ICONS, mounted on swinging leaves, 64° open so art stays visible) + ShopBrowse PAGINATION (16/page, windowed pager, page info, prev/next, scroll-to-grid; tests updated to new contract). Suites: shop 35/35, gender 26/26, wardrobe 22/22, commerce 25/25 + regressions.
- 🗺️ Future vision noted: Meesho/Myntra reselling ops, dropshipping flows, Wishlink-style deals page, Meesho-affiliate page — earmarked for roadmap (not built).
- ✅ Phase 24: FULL SENIOR AUDIT — fixed wood-texture 404 (npm→GH mirror), noopener×3, inline-onclick→data-attrs (affiliate), added Cloudflare _headers (CSP/XFO/Referrer/Permissions), route sanity check (no broken links), 0 console errors on 10-route sweep, AUDIT.md with 1M-user scale brief. Gates: wardrobe 22, shop 35, commerce 25, gender 26, drape 26, upgrades 16, admin 24, responsive 57, build 175.
- ✅ Phase 25: ORDER AUTO-LOG — checkout pushes order lines to Supabase `orders` (best-effort 1.4s race, keepalive, never blocks COD WA); /track lookup now matches customer_phone too; e2e-commerce +1 (26/26) + live DB verification. Full loop verified: checkout → Supabase rows → /track shows them.
- ✅ Phase 26: Rack QC pass — X-scissor hangers replaced with real bar+wing hangers, collars tucked to pole, floating shelf folds grounded (thick slab + brass brackets), shell interior dark-patch fixed (DoubleSide), hologram offsets clear of HUD card. e2e 22/22, build 175.
- ✅ Phase 27: CONNECTED FLOW + ROOM USABILITY — (a) homepage flagship strip "Step inside the 3D Wardrobe" with 3 room deep-links, /shop "🚪 Walk it in 3D" chip, PDP "🪞 See this piece in the 3D Wardrobe" chip (server-side room mapping); (b) first-visit coachmark (drag/scroll/arrows/tap + Got it, localStorage once); (c) keyboard walk ↑↓←→/PgUp-PgDn/Home room-stepping; (d) travelTo → glideTo JS animator + snapScroll deep-link fix (headless/CSS-smooth trap bypassed). e2e-wardrobe door-links assertion >=3 (door cards + strip pills both legit entries). Suites on built preview: wardrobe 22/22, shop 35/35, commerce 26/26, gender 26/26, build 175.
- ❌➡️✅ Phase 28: DIRECTIVE — 3D Walk-In Wardrobe RETIRED (user: "bhut bakwas, hatao"): wardrobe.astro→smart redirect /deals, wardrobe3d.js + posters + e2e-wardrobe removed. NAVBAR REBUILT professional 5-item set: Store · Women's · Men's · Deals · Resell & Earn (+ icons, Start Earning→/resell) — Affiliate Hub/3D pages out of nav. NEW SYSTEM PAGES: /deals (Wishlink-style Deals Vault: live midnight countdown, Top Steals shareable rail, 6 working filter chips, 24-card grid, add-cart wired, WA deal shares) + /resell (Meesho-style Resell Studio: income hero + stats, 3 steps, white-label dropship promise band, top-margin catalog w/ working Copy Link + Share WA, FAQ, partner bridge→/affiliate). Homepage: dual-system arch gateway (Deals × Resell) + income-engine strip replaces wardrobe sections; PDP+shop chips→/deals//resell; footer links swapped. BONUS BUGFIXES: dead homepage deal "Add to Bag" buttons wired to add-cart, affiliate dead copy-link/payout buttons + dead platform pills fixed. Suites: systems 27/27 (new), shop 35/35, commerce 26/26, gender 26/26, build 177.
- ✅ Phase 29: ERROR-FREE + SMOOTH + 3D ROOM RECOVERY — (a) 3D Wardrobe restored from git (v4.1 + Phase 27 usability intact), footer entry re-added (navbar stays 5-item clean); (b) ROOT BUG fixed: catalog fallback dropped MEN_PRODUCTS when Supabase unreachable → empty rooms/PDP 404s; both fallback paths now return women+men; (c) Supabase stall-killers: 3.5s/3s AbortSignal timeouts on products/orders queries (+admin) — pages render fast even when DB slow; (d) wardrobe room pick hardened (fill-to-6 top-up) + JS guards for empty rooms; (e) PDP related rail tops up cross-category (never thin); (f) e2e suites made dataset-adaptive (live DB ya fallback — dono pe green). Gates: wardrobe 21/21, systems 27/27, shop 34/34, commerce 26/26, gender 26/26, 10-route sweep 0 errors, build clean.
- ✅ Phase 30: SILK SMOOTHNESS PASS — Astro prefetchAll (hover pe page pre-load → click INSTANT feel) + global silk interaction layer: buttery press scale (0.965) on all links/buttons, smooth scroll-behavior, tap-flash removed (mobile), lux easing standardized on a/button transitions, soft focus rings, reduced-motion respected. Gates: systems 27/27, shop 34/34, commerce 26/26, gender 26/26, wardrobe 21/21, 0 console errors.
- ✅ Phase 31: APP-LIKE SMOOTHNESS (click lag killed) — (a) catalog in-memory cache 120s TTL + products timeout 3.5s→1.8s: dev-preview pages that waited on DB per click now render instantly; (b) Astro ClientRouter ON — SPA-style soft navigation, no full reload/white flash; (c) app.js global listeners guarded (no double add-cart), resell/affiliate doc handlers + index/deals timers duplicate-proofed; (d) 3D pages (/wardrobe /showroom /mirror) force full reload via data-astro-reload (WebGL boot safety). Verified: SPA nav marker survives, cross-page cart adds exact (qty 2), wardrobe boots after footer click, 0 errors. Suites: systems 27/27, shop 34/34, commerce 26/26, gender 26/26, wardrobe 21/21, build clean.
- ✅ Phase 32: REAL-SITE POLISH — (a) gold route progress bar on every SPA navigation (guarded listener, no duplicates); (b) soft media reveal — images fade in on load (per-boot wiring, reduced-motion safe, error-safe); (c) branded 404 page (serif 4◆4 + Deals/Resell/Store exits) — default dead-end gone. Suites all green: systems 27, shop 34, commerce 26, gender 26, wardrobe 21. Build clean.
- ✅ Phase 33: LOCAL MEDIA INDEPENDENCE — all Unsplash hotlinks removed (8 women's catalog products + 3 homepage category cards) → AI-generated premium local images (public/images/women/w1-w8, cat/c1-c2; winter card reuses w7 puffer). Fallback catalog now 100% local/offline-proof: zero broken images on /, /shop, /women, /deals even with no network. Suites: shop 34/34, systems 27/27, build clean.
- ✅ Phase 34: IMAGE QUALITY UPGRADE — all 10 local visuals 2x Lanczos-upscaled + unsharp/contrast/color enhanced, converted JPEG→WebP (4.3MB → ~3MB), refs updated in catalog.js + index.astro. Crisp on retina/large cards; 0 broken imgs; suites shop 34/34, commerce 26/26; build clean.
- ✅ Phase 35: 3D WARDROBE REALISM — procedural canvas textures (oak plank floor w/ grain+knots+bump, plaster weave walls & panels, bordered boutique carpet rugs w/ gold pinstripes) replace flat CG colors; zero-network so the room looks real even offline. CDN hardwood still upgrades when online. Suite wardrobe 21/21, 0 errors, build clean.
- ✅ Phase 36: PROFESSIONAL TYPOGRAPHY — fonts fully self-hosted (Bodoni Moda var normal+italic, Inter var 300-700 → public/fonts/*.woff2, preloaded, font-display:swap; Google Fonts CDN removed → identical rendering offline/online, no FOUT). Global polish: tabular-nums (no price/timer jitter), font-optical-sizing:auto for display serif, tightened heading tracking, grayscale font smoothing. Suites 34/27 green, build clean.
- ✅ Phase 36b: FOOTER CLEANUP — removed "Crafted with obsession in India" credit line; bottom bar now a single centered `© year SHEF. All rights reserved.` Codebase swept clean of lorem/placeholder/made-with strings. Suites 34/34, build 34 pages. (commit bee934f)
- ✅ Phase 37: 3D SHOWROOM PORT (user's own repo github.com/aiboys016-boop/shelf @ca89160) — full chamber system integrated into our Astro store: (a) 10 chamber components + hub page /showroom (chamber switcher) + 10 dedicated pages /showroom/* (old Three.js showroom.astro replaced); (b) Hybrid Spatial Engine = hi-res image-composite chambers (CSS 3D + hotspots, no WebGL) + ShowroomRack's optional 60FPS WebGL mode via lazy three.js r125; (c) ALL assets localized: 39 chamber renders downloaded lh3→public/showroom/img/*.jpg (md5-deduped), three.js r125 → public/vendor/, Material Symbols self-hosted 36KB subset (42 PUA codepoints — ligature approach abandoned after subset dropped glyphs; icons rewritten to &#xXXXX; entities in markup); (d) brand re-tokenized: SHELF.STORE→SHEF., /3d-showroom→/showroom, blush/blue palette→SHEF warm/gold; 14 M3-style semantic tokens (secondary/surface-container*/on-*) defined in @theme (were dead classes in source repo — buttons/badges now render properly); (e) zero external refs remain (audited). Gates: build 44 pages clean; Playwright verified hub + WebGL toggle (canvas live, 0 console errors) + saree-vault; suites shop 34/34, responsive 57/57, systems 27/27.
- ✅ Phase 38: CHAMBER VISUAL IDENTITIES (user: "sab same lag raha hai" — 8/10 rooms were peach-twins) — (a) HERO SWAPS from user's repo reference pool: Chamber 02 → midnight-navy hoodie rail (rewritten as "Midnight Hoodie Rail": 4 hoodie slots, product crops cut from the render itself 43/45/46.jpg, pins re-aligned via screenshot loop, drag pill → bottom-left), Chamber 03 Puffer → noir runway tunnel backdrop (41.jpg), Chamber 06 Mirror Hall → blue-neon arch render (42.jpg); (b) CINEMATIC GRADES: Sneaker cool-mint (hue-rotate 165°), Streetwear concrete-mono (saturate .15 + cool overlay — warm bg-tint gradient was the hidden culprit), Y2K cyber neon edges (fuchsia/cyan screen blend), Spider dusk crimson vignette + brightness .8; Saree (gold blush), Winter (snow), Bodycon (ivory) kept signature; (c) per-chamber ACCENT TABS on hub (10 signature colors via switchChamber map); (d) QUALITY: all 16 room heroes re-downloaded at w1600 hi-res (512px → 1376px, ~30KB → ~100KB each); (e) PERFORMANCE: loading=lazy + decoding=async on all chamber imgs (16+). Suites: shop 34/34, systems 27/27, responsive 57/57, build 44 pages clean.
