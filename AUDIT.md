# SHEF. — Senior Engineering Audit (2026-10-19)
> Scope: full-site bug sweep, security review, load-readiness for ~1M users/month spikes.
> Method: static pattern audit (XSS/CSRF/secrets/routes), live Playwright console + 404 sweep across 10 routes, network trace, e2e regression suites (8 packs), build verification.

## Legend
- ✅ Fixed this audit cycle
- ⚠️ Accepted risk / by design
- 📋 Recommended (needs decision/budget)

---

## 1. CRITICAL — (none open)

All critical paths (render → cart → checkout → PDP) are green on 8 regression suites.
No open RCE/XSS/session-theft vectors found in first-party code.

## 2. HIGH

| # | Finding | Status |
|---|---------|--------|
| H1 | **Wood floor textures silently 404'd** — npm tarball of three@0.160.0 excludes `examples/`; floor always fell back to flat color | ✅ CDN switched to GitHub mirror (`gh/mrdoob/three.js@r160`) — floor + roughness + bump now load |
| H2 | **Admin gate = single hardcoded client-side passcode** (`GATE_CODE` in admin.astro) | ⚠️ Anyone reading source can unlock. Acceptable for pre-launch demo. 📋 Before real orders: move admin behind Supabase Auth (email+magic link) or at minimum hash-compare + rate-limit |
| H3 | Supabase **anon key public** in client | ⚠️ By design for anon RLS. ✅ Verified RLS: DELETE is silent no-op, 0 public storage buckets. 📋 Keep `products` read-only public; writes via service-role server function only |

## 3. MEDIUM

| # | Finding | Status |
|---|---------|--------|
| M1 | `target="_blank"` without `rel="noopener"` (3 spots: affiliate, admin layout) — reverse-tabnabbing | ✅ Fixed: `rel="noopener noreferrer"` added |
| M2 | Inline `onclick=` handlers with interpolated affiliate URLs (XSS + blocked by strict CSP) | ✅ Refactored to `data-*` + delegated listeners |
| M3 | No security headers | ✅ `public/_headers` — CSP (locked to first-party + jsdelivr + Supabase + WhatsApp), `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy` (camera/mic/geo off), COOP/CORP |
| M4 | **Meesho image hotlinks** — 150+ product images hotlinked from third party | ⚠️ Not WebGL-CORS-safe (handled via canvas fallbacks) + can 403/rate-limit under load. 📋 Pre-launch: mirror images into own Cloudflare R2/Supabase storage during daily sync |
| M5 | Cart/checkout WA message built client-side | ⚠️ By design (COD via WhatsApp). Numbers/items server-verified only if order-log added — see roadmap item ① |

## 4. LOW / HYGIENE

| # | Finding | Status |
|---|---------|--------|
| L1 | `/cart` & `/track-order` 404 → false alarm: no in-code references; probe URLs were wrong (footer correctly links `/track`) | ✅ Confirmed non-issue |
| L2 | `JSON.parse` guards: 12/12 audited sites wrapped in try/catch or fixed-literal data | ✅ Clean |
| L3 | `fetch()` without catch: 0 | ✅ Clean |
| L4 | `eval`/`new Function`: 0 | ✅ Clean |
| L5 | console/page errors across / /shop /men /women /wardrobe /mirror /affiliate /track /product: **0 JS errors** post-fix | ✅ Clean |
| L6 | XSS: all `innerHTML` template sites (cart, wishlist, search, quick-view, toast) use `esc()` / `textContent` | ✅ Verified in-app |

## 5. WILL 1,000,000 FANS BREAK IT? — honest load brief

Static-read architecture = the heavy lifting is CDN-side:

| Layer | Verdict for 1M-user spikes |
|-------|---------------------------|
| **Pages (175)** | Pure static HTML/JS → Cloudflare edges absorb practically unlimited RPS. ✅ |
| **Product images** | ❗ Worst risk: ~150 Meesho hotlinks. Under viral traffic Meesho may throttle → broken images. Soft-fallback exists (canvas/no-img), but 📋 mirror to own R2 in sync job. |
| **catalog.json** | Static file on CDN — ✅ fine |
| **Checkout** | WhatsApp intent = client-side, zero server bottleneck ✅ (no DB writes during COD) |
| **Supabase** | Only reads + admin writes; free tier ~500 concurrent — fine for storefront, **not** for public order tracking at scale (📋 cache `/track` lookups per order-id at edge) |
| **3D wardrobe** | Heavy GPU page runs 100% client-side; ✅ zero server cost; auto quality governor protects low-end phones |
| **Sync worker** | Scheduled daily sync is single-run — ✅ |

**Playbook for 1M launch:** images→R2, keep COD via WA, track-lookup edge cache, Supabase stays read-only. ✅ Architecture otherwise sound.

## 6. GATE RESULTS (post-fix, this cycle)

| Suite | Result |
|-------|--------|
| wardrobe | 22/22 |
| shop | 35/35 |
| commerce | 25/25 |
| gender-pages | 26/26 |
| drape-extras | 26/26 |
| upgrades | 16/16 |
| admin | 24/24 |
| responsive | 57/57 |
| build | 175 pages ✓ |

## 7. NEXT-UP RECOMMENDATIONS (ordered)
1. 📋 **Image mirroring to R2** in daily sync (the only true 1M risk)
2. 📋 Supabase Auth for /admin
3. 📋 Order auto-log at checkout (roadmap ①)
4. 📋 `/track` edge cache per order-id
5. 📋 Wishlink-style deals page (user-vision roadmap)
