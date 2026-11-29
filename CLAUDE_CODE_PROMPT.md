# 🏛️ SHELF STORE — MASTER CLAUDE CODE (OMNICODE) ARCHITECTURE PROMPT

> **Project Identity:** SHELF STORE (High-Editorial 3D Architectural Fashion Storefront)  
> **Stack:** Astro v5 + Tailwind CSS v3.4 + Supabase Cloud (PostgreSQL) + Three.js / Canvas  
> **Brand Lock:** **SHELF STORE** (Do NOT use "Drape" — Drape was only the reference placeholder)  
> **Deployment Rule:** **STRICTLY LOCAL.** Do NOT run `wrangler deploy` or `git push` until explicit confirmation.

---

## 🎯 OBJECTIVE FOR CLAUDE CODE

Convert the raw HTML/Three.js reference files from `reference_3d_showroom/` into clean, modular, production-grade **Astro components** for **SHELF STORE**. The final UI must feel like top-tier luxury architectural fashion (Zara, Balenciaga, SSENSE, Gentle Monster) with fluid 3D spatial stages, live hot-spots, and instant zero-lag database queries.

---

## 📐 1. THE 6 MASTER CHAMBERS (DEDUPLICATED)

Out of the 116 raw reference folders, all duplicates have been filtered. The canonical manifest is locked in [`src/data/chambers.json`](file:///d:/SHELF_STORE/src/data/chambers.json):

1. **Chamber 01: Haute Couture Saree Vault**
   - *Source:* `reference_3d_showroom/haute_couture_saree_vault_architectural_3d_draping/code.html`
   - *Target Component:* `src/components/chambers/SareeVault.astro`
   - *Features:* Circular suspended halo rail, 4 interactive spatial pins (Mermaid, Pearl, Noir, Glacier), silk drape inspect drawer.

2. **Chamber 02: Industrial Studio Rack Room**
   - *Source:* `reference_3d_showroom/hoodie_rack_room_3d_fashion_walkthrough/code.html`
   - *Target Component:* `src/components/chambers/HoodieRack.astro`
   - *Features:* Rolling double steel rack, 450 GSM winter drop, colorway switcher (Core Black, Graphite, Sky Oversized, Midnight Cyber, Rose Clay), size selector chips.

3. **Chamber 03: Volumetric Puffer Lightbox**
   - *Source:* `reference_3d_showroom/ghost_puffer_lightbox_inspection_refined_lighting/code.html`
   - *Target Component:* `src/components/chambers/PufferLightbox.astro`
   - *Features:* 360° amber caustic turntable, micro-wire suspended obsidian puffer, 800 fill power inspect sheet.

4. **Chamber 04: Sculptural Footwear Pavilion**
   - *Source:* `reference_3d_showroom/men_s_footwear_chamber_3d_sculptural_sneaker_gallery/code.html`
   - *Target Component:* `src/components/chambers/SneakerPavilion.astro`
   - *Features:* Classical arches, curved plinths with pulse pins, chunky futuristic runners & sand dune sculpts.

5. **Chamber 05: Streetwear Outfit Chamber**
   - *Source:* `reference_3d_showroom/men_s_streetwear_outfit_chamber_3d_interactive_fitting_stage/code.html`
   - *Target Component:* `src/components/chambers/StreetwearStage.astro`
   - *Features:* Multi-layer fitting stage, tactical outerwear combinations.

6. **Chamber 06: Mirror Hall Virtual Try-On**
   - *Source:* `reference_3d_showroom/mirror_hall_3d_virtual_try_on_chamber/code.html`
   - *Target Component:* `src/components/chambers/MirrorHallTryOn.astro`
   - *Features:* Personalized 3D avatar mannequin, spatial dressing room modal.

---

## 🗄️ 2. DATABASE & ZERO-LAG HIGH-CONCURRENCY PROTOCOL

- **Supabase Cloud Instance:** `https://qgpfqgtjmusghebcctxf.supabase.co`
- **Catalog Service:** [`src/services/catalog.js`](file:///d:/SHELF_STORE/src/services/catalog.js)
  - Features a built-in **60-second in-memory cache** (`cachedProducts`, `cachedOrders`).
  - High traffic of 10,000+ users will hit memory (0.1ms latency) rather than overwhelming Postgres connections.
  - Fail-safe fallback to curated `STATIC_PRODUCTS` if network drops.
  - All 113 products use remote HTTPS CDN images.

---

## 🎨 3. DESIGN SYSTEM & UI TOKENS LOCK

Always reuse the tokens defined in the design system:
- **Typography:** `Bricolage Grotesque` (headlines, titles, HUD tags) + `Inter` (body, tables).
- **Colors:**
  - Canvas: `#FCEFED` (Studio Peach) / `#121214` (Studio Noir Dark Mode)
  - Primary Ink: `#111111` / `#FFFFFF`
  - Accent Cobalt: `#2F6BFF`
  - Radiance Glow: `#FF7043` / `#FF8A65`
  - Frosted Glass Border: `rgba(201, 206, 216, 0.45)`
- **Radii:** Pills `rounded-full`, Cards `rounded-2xl`, Modals `rounded-3xl` with `backdrop-blur-xl`.
- **Anti-microscopic policy:** No text below 11px. Minimum touch targets 40px.

---

## 🛠️ 4. STEP-BY-STEP EXECUTION INSTRUCTIONS FOR CLAUDE CODE

```bash
# 1. Verify environment locally
node -v
npm run build

# 2. Wire the chambers in src/pages/3d-showroom/index.astro:
# - Import src/data/chambers.json
# - Allow switching between Chamber 01-06 via pills & portal click
# - Embed interactive 3D stage with hotspots & floating plinth cards

# 3. Upgrade src/pages/admin/index.astro:
# - Connect to live Supabase stats (113 products, 5 orders)
# - Rebrand cleanly from "Drape" to "SHELF STORE MASTER COMMAND"
# - Implement search & quick filter for all 113 items

# 4. Verify local build passes with 0 errors:
npm run build
```
