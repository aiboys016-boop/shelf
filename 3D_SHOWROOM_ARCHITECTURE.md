# 🏛️ 3D Virtual Showroom & Spatial Chambers Architecture Guide
> **Master Blueprint for AI Agents & Developers**  
> *Transforming 2D Architectural Renders into Production-Grade, Interactive 3D Spatial Fashion Chambers*

---

## 1. Executive Summary & Core Objective

The **Shelf 3D Virtual Showroom** is an architectural luxury e-commerce experience built on **Astro**, **Tailwind CSS**, and **Vanilla JS**. It bridges the gap between high-end editorial spatial 3D renders (Octane / Blender / Stitch prototypes) and real-time interactive browser performance.

Instead of heavy WebGL/Three.js assets that take 10+ seconds to load, this architecture uses a **Hybrid Spatial Engine**:
1. **Ultra-High-Resolution Architectural Renders** (Google Cloud CDN / WebP).
2. **Hardware-Accelerated CSS 3D Transforms** (`perspective`, `rotateX`, `rotateY`, `translateZ`, `scale3d`).
3. **Inertial Physics & Parallax Tracking** (smooth cursor/touch interpolation).
4. **Pinned Spatial Hotspots & Interactive Telemetry** (macro zooms, 360° turntables, colorway switches, and outfit bundle calculations).

This document serves as the **ground truth design and implementation specification** for any AI agent or engineer extending, modifying, or converting reference chambers.

---

## 2. Directory Tree & System Hierarchy

```text
d:\SHELF_STORE\
│
├── 3D_SHOWROOM_ARCHITECTURE.md ───────────────── [THIS FILE] Master System & Agent Specification
│
├── reference_3d_showroom/ ────────────────────── 74 Raw Stitch/Octane Prototype Folders
│   ├── men_s_streetwear_outfit_chamber.../ ───── Chamber 05 reference (code.html + screen.png)
│   ├── mirror_hall_3d_virtual_try_on.../ ─────── Chamber 06 reference (code.html + screen.png)
│   ├── ghost_puffer_lightbox_inspection.../ ──── Chamber 03 reference (code.html + screen.png)
│   ├── all_season_collections_vault.../ ──────── Chamber 02 reference (code.html + screen.png)
│   ├── contemporary_saree_vault.../ ──────────── Chamber 01 reference (code.html + screen.png)
│   └── [69 other raw prototype chambers] ─────── Renders, scripts & layout references
│
├── src/
│   ├── pages/
│   │   ├── index.astro ───────────────────────── Main Platform Home (Spatial Portals Entry)
│   │   │
│   │   └── 3d-showroom/ ──────────────────────── Dedicated 3D Showroom Routing
│   │       ├── index.astro ───────────────────── 🏛️ Master Atrium (Filter by Category, Dynamic Chamber Cards)
│   │       ├── streetwear-stage.astro ────────── 🛹 Dedicated Chamber 05: Men's Streetwear
│   │       ├── mirror-hall.astro ─────────────── 🪞 Dedicated Chamber 06: Mirror Hall Virtual Try-On
│   │       ├── puffer-lightbox.astro ─────────── 🔬 Dedicated Chamber 03: Ghost Puffer Lightbox
│   │       ├── showroom-rack.astro ───────────── 🧥 Dedicated Chamber 02: All-Season Vault
│   │       ├── saree-vault.astro ─────────────── 🥻 Dedicated Chamber 01: Saree Vault
│   │       ├── sculptural-bodycon.astro ──────── 🏺 Dedicated Chamber 10: Sculptural Bodycon
│   │       ├── sneaker-pavilion.astro ────────── 👟 Dedicated Chamber 04: Sneaker Pavilion
│   │       ├── y2k-cyber.astro ───────────────── 👾 Dedicated Chamber 07: Y2K Cyber Street
│   │       ├── winter-alpine.astro ───────────── 🏔️ Dedicated Chamber 08: Winter Alpine
│   │       └── spider-verse.astro ────────────── 🕷️ Dedicated Chamber 09: Spider-Verse Rack
│   │
│   ├── components/
│   │   ├── chambers/ ─────────────────────────── Modular Chamber Visual Engines
│   │   │   ├── StreetwearStage.astro ─────────── Complete 3D Parallax, Orbit, Hotspots & Bundle Math
│   │   │   ├── MirrorHallTryOn.astro ─────────── Dual 180° Mirror Reflection & Silhouette Morph
│   │   │   ├── PufferLightbox.astro ──────────── 360° Drag Turntable, Swatches & Macro Tiles
│   │   │   ├── ShowroomRack.astro ────────────── Dual Winter/Summer Camera Pivots & Telemetry
│   │   │   ├── SareeVault.astro ──────────────── Fluid Cloth Wave Simulator & Zari Zoom
│   │   │   ├── SneakerPavilion.astro ─────────── Levitating Plinth Tilt & Sole Exploded View
│   │   │   ├── SculpturalBodycon.astro ───────── Tension Stress Lines & Stretch Slider
│   │   │   ├── Y2KCyberStreet.astro ──────────── Neon Caustic Pedestals & Cyber Visor Pins
│   │   │   ├── WinterAlpine.astro ────────────── Sub-Zero Temp Dial & Thermal Overlay
│   │   │   └── SpiderVerseRack.astro ─────────── Halftone Dot Shader & Web-Snap Cam
│   │   │
│   │   └── SpatialCartDrawer.astro ───────────── Floating Spatial Cart Drawer & Checkout Bridge
│   │
│   └── services/
│       └── catalog.js ────────────────────────── Single Source of Truth for Garment Data & CDN URLs
```

---

## 3. Strict Design System Lock & Visual Tokens

Every Chamber must adhere strictly to these design tokens to maintain seamless visual harmony across the entire virtual studio:

| Token Name | Value | Purpose & Usage |
| :--- | :--- | :--- |
| **Studio Tint (Cyclorama)** | `#FCEFED` / `bg-bg-tint` | Warm peach studio cove background |
| **Primary Ink** | `#111111` / `#000000` | High-contrast typography and primary action buttons |
| **Electric Blue** | `#2F6BFF` / `#004fda` | Interactive active states, telemetry pulses, hover glows |
| **Caustic Glow** | `#FF7043` / `#FF8A65` | Lighting accents, warm pedestals, highlight badges |
| **Dunes Slate** | `#7E879E` | Secondary captions, subheadings, structural borders |
| **Frosted Glass** | `rgba(255, 255, 255, 0.85)` | `backdrop-blur-md border border-white/60 shadow-sm` |
| **Hairline Border** | `rgba(201, 206, 216, 0.45)` | Ultra-crisp division lines on floating cards |
| **Primary Typography** | `Bricolage Grotesque` | Enforced globally across headlines, titles, and telemetry |

---

## 4. How Static Renders Are Converted to 3D

The primary mistake is treating reference images as static `<img>` tags. In this architecture, an image is the **visual anchor of a multi-layered 3D spatial viewport**:

### Architecture of a 3D Chamber Canvas:
```text
┌─────────────────────────────────────────────────────────────────┐
│ 1. VIEWPORT CONTAINER (perspective: 1200px, overflow: hidden)   │
│   ┌───────────────────────────────────────────────────────────┐ │
│   │ 2. 3D TRACKING STAGE (transform-style: preserve-3d)       │ │
│   │   - Reacts to mouse coordinates (parallax: rotateX/Y)     │ │
│   │   - Reacts to drag gestures (orbit: rotateY)              │ │
│   │   - Reacts to camera buttons (translateZ / scale)         │ │
│   │   ┌─────────────────────────────────────────────────────┐ │ │
│   │   │ 3. ARCHITECTURAL BACKGROUND (High-Res Render)       │ │ │
│   │   │    - Subtle translateZ(-40px) depth separation      │ │ │
│   │   └─────────────────────────────────────────────────────┘ │ │
│   │   ┌─────────────────────────────────────────────────────┐ │ │
│   │   │ 4. AMBIENT LIGHTING OVERLAYS                        │ │ │
│   │   │    - Top spotlight beam: bg-gradient-to-b           │ │ │
│   │   │    - Floor bounce: bg-gradient-to-t from-bg-tint    │ │ │
│   │   └─────────────────────────────────────────────────────┘ │ │
│   │   ┌─────────────────────────────────────────────────────┐ │ │
│   │   │ 5. SPATIAL HOTSPOTS (translateZ(60px))              │ │ │
│   │   │    - Pinned coordinates on specific garment parts   │ │ │
│   │   │    - Pulsating CSS sonar ring                       │ │ │
│   │   │    - Click expands frosted glass detail card        │ │ │
│   │   └─────────────────────────────────────────────────────┘ │ │
│   └───────────────────────────────────────────────────────────┘ │
│   ┌───────────────────────────────────────────────────────────┐ │
│   │ 6. SPATIAL HUD OVERLAY (z-index: 20, pointer-events: none)│ │
│   │   - Telemetry badges (temp, garments hung, engine status) │ │
│   │   - Floating camera preset pills (interactive)            │ │
│   │   - Colorway swatches & look assemblers (interactive)     │ │
│   └───────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

---

## 5. The 6 Core Interactive 3D Mechanisms

### Mechanism 1: 3D Mouse Parallax Depth
Gives the user the feeling of looking through a window into a physical room.

```javascript
// Mathematical Parallax Formula
const stage = document.getElementById('spatial-stage');
window.addEventListener('mousemove', (e) => {
  const { innerWidth, innerHeight } = window;
  // Normalized coordinates from -1 to 1
  const x = (e.clientX / innerWidth) * 2 - 1;
  const y = (e.clientY / innerHeight) * 2 - 1;
  
  // Subtle rotation: Max ±5 degrees
  const rotY = x * 5;
  const rotX = -y * 4;
  
  stage.style.transform = `perspective(1200px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
});
```

### Mechanism 2: 360° Horizontal Turntable Orbit
Allows smooth mouse/touch dragging to inspect garments in full round.

```javascript
let isDragging = false;
let startX = 0;
let currentRotation = 0;

viewport.addEventListener('mousedown', (e) => {
  isDragging = true;
  startX = e.clientX;
  viewport.style.cursor = 'grabbing';
});

window.addEventListener('mousemove', (e) => {
  if (!isDragging) return;
  const deltaX = e.clientX - startX;
  startX = e.clientX;
  currentRotation += deltaX * 0.4; // Sensitivity coefficient
  modelLayer.style.transform = `rotateY(${currentRotation}deg)`;
});

window.addEventListener('mouseup', () => {
  isDragging = false;
  viewport.style.cursor = 'grab';
});
```

### Mechanism 3: Multi-Angle Camera Presets
Instant, smooth cinematic camera movements:
- **Preset 01 (Front Look 0°):** `scale(1.0) translate(0, 0)`
- **Preset 02 (Rack Angle 45°):** `scale(1.12) translate(-6%, -2%) rotateY(-6deg)`
- **Preset 03 (Sneaker Plinth Zoom):** `scale(1.35) translate(4%, -18%)`
- **Preset 04 (Back Detail 180°):** `scale(1.18) translate(0, -6%) rotateY(180deg)`

### Mechanism 4: Pinned Spatial Hotspots
Each hotspot is pinned at relative percentages (`left: 48%; top: 32%`) and floats in front of the render (`translateZ(50px)`):
- Numeric badge (e.g., `01`, `02`)
- Expanding ping animation (`animate-ping bg-secondary/40`)
- On click / hover: Reveals garment title, fabric specifications, and instant add-to-bag button.

### Mechanism 5: Dual-Aspect Mirror Hall Reflection
Implemented in `MirrorHallTryOn.astro`:
- Front mannequin represents the primary interactive avatar.
- Rear mirrored reflection is rendered with `scaleX(-1) opacity-65 blur-[0.5px]` to simulate real architectural silver-nitrate mirror optics.
- Rotating the front avatar synchronously rotates the rear reflection in inverted phase.

### Mechanism 6: Live Dynamic Price & Bundle Calculation
When assembling looks in chambers (e.g., Chamber 05 Streetwear Stage):
- Multiple items are listed with individual prices (`₹6,499`, `₹4,299`, `₹3,899`, `₹2,650`, `₹1,150`).
- Toggle switches update total in real time.
- If all items are selected, a **10% Curated Ensemble Discount** is applied.
- Directly pushes to the global `SpatialCartDrawer` state.

---

## 6. Chamber Reference Mapping (74 References → Production)

The `reference_3d_showroom/` folder contains Stitch exports. Every folder has a `code.html` file containing the original Tailwind layout and Google CDN image URLs. Here is how they map into the production application:

| Reference Folder in `reference_3d_showroom/` | Dedicated Production Route | Core Astro Component | Key Features & Systems |
| :--- | :--- | :--- | :--- |
| `men_s_streetwear_outfit_chamber_3d_interactive_fitting_stage/` | `/3d-showroom/streetwear-stage` | `StreetwearStage.astro` | 3D Parallax, 5 Hotspots, 4 Camera Presets, Bundle Pricing Math |
| `mirror_hall_3d_virtual_try_on_chamber/` | `/3d-showroom/mirror-hall` | `MirrorHallTryOn.astro` | Dual 180° Reflection, Silhouette Morph (Slim/Regular/Broad), 3 Looks |
| `ghost_puffer_lightbox_inspection/` | `/3d-showroom/puffer-lightbox` | `PufferLightbox.astro` | 360° Drag Turntable, 4 Color Swatches, Macro Down Feather Tiles |
| `all_season_collections_vault_men_women_winter_summer/` | `/3d-showroom/showroom-rack` | `ShowroomRack.astro` | Dual Winter/Summer Rack Split, Gender Switcher, Thermal Telemetry |
| `contemporary_saree_vault_architectural_3d_draping/` | `/3d-showroom/saree-vault` | `SareeVault.astro` | Fluid Drape Cloth Wave Physics, Zari Weave Macro Zoom |
| `sculptural_bodycon_vault_architectural_3d_walkthrough/` | `/3d-showroom/sculptural-bodycon` | `SculpturalBodycon.astro` | Tension Stress Lines, Fabric Stretch Elasticity Slider |
| `men_s_footwear_chamber_3d_sculptural_sneaker_gallery/` | `/3d-showroom/sneaker-pavilion` | `SneakerPavilion.astro` | Levitating Plinth Tilt, Exploded Sole Dissection, Lug Tread Inspect |
| `y2k_cyber_streetwear_capsule_3d_walkthrough/` | `/3d-showroom/y2k-cyber` | `Y2KCyberStreet.astro` | Neon Caustic Pedestals, Visor Spatial Hotspots, Acid Wash Shaders |
| `winter_alpine_chamber_luxury_architectural_installation/` | `/3d-showroom/winter-alpine` | `WinterAlpine.astro` | Sub-Zero Temperature Slider (-20°C to 0°C), Thermal Cam Filter |
| `spider_verse_rack_room_3d_fashion_walkthrough/` | `/3d-showroom/spider-verse` | `SpiderVerseRack.astro` | Comic Halftone Shader Overlay, Web Sling Camera Transition |

---

## 7. How an AI Agent Converts a New Reference into Code

Follow this exact 5-step protocol whenever adding or upgrading a chamber:

### Step 1: Inspect `code.html` in the Reference Directory
Read lines of `reference_3d_showroom/<folder_name>/code.html` to extract:
- Background image URL (must be valid Google CDN URL).
- Typography and HUD badges.
- Spatial hotspot coordinates and garment descriptions.

### Step 2: Create Modular Component in `src/components/chambers/`
Follow the standard component boilerplate:
- Container with `perspective: 1200px` and `select-none`.
- Background element with subtle studio gradient overlays.
- Pinned hotspots with pulsing radar rings.
- Bottom floating control dock (camera angles, color swatches, add-to-bag).

### Step 3: Add Client-Side Script
Include inline `<script>` with:
- Mouse parallax tracking with spring interpolation.
- Orbit drag mechanics (with passive touch event listeners).
- Hotspot card expand/collapse listeners.
- Custom event dispatch to cart: `window.dispatchEvent(new CustomEvent('spatial-cart-add', { detail: garment }));`.

### Step 4: Create Standalone Page in `src/pages/3d-showroom/[slug].astro`
- Import `Layout.astro` and your newly created Chamber component.
- Add meta title, SEO description, and back-link to `/3d-showroom/`.

### Step 5: Register in Master Atrium (`src/pages/3d-showroom/index.astro`)
- Add the chamber card to the atrium grid with category filter tags, live status badge, and direct URL.

---

## 8. Verification & Zero-Placeholder Policy

Before committing or pushing any chamber:
1. **Zero Unsplash URLs:** Run `git grep "unsplash.com"` — must return 0 results. All media must use Google Cloud CDN or verified local assets.
2. **Build Integrity:** Run `npm run build` — must generate all static pages without TypeScript or Astro template errors.
3. **No Dev Servers Left Running:** Ensure all preview or vite background processes are killed after verification.

---
*Maintained by the Shelf Architecture Team · For questions or extension requests, reference `3D_SHOWROOM_ARCHITECTURE.md`.*
