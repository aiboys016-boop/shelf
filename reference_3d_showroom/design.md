# Drape — Design System & UI Specification (`DESIGN.md`)
## 1. Brand & Core Philosophy
- **Identity:** Modern 3D walk-through architectural fashion showroom.
- **Look & Feel:** Clean editorial layout, minimal typography, soft warm-tint studio lighting, tactile floating pill controls.
- **Rules:** Sentence case only (no ALL-CAPS headers or buttons). No heavy drop-shadows or cluttered borders.
---
## 2. Color Palette & Tokens
### Base & Surfaces
- `color-surface-white`: `#FFFFFF` (Panels, active cards, sheets)
- `color-bg-tint`: `#F4F6FA` (Default neutral page canvas)
- `color-studio-peach`: `#FCEFED` (3D studio background and fog for warm rooms)
- `color-dunes-slate`: `#7E879E` (Outdoor moody overcast room)
### Typography & Ink
- `color-text-primary`: `#111111` (Headings, primary CTA, dark icons)
- `color-text-muted`: `#6B7380` (Subtitles, prices, secondary labels)
- `color-text-disabled`: `#9CA3AF` (Out of stock items)
### Accents & Focus
- `color-accent-blue`: `#2F6BFF` (Active states, link hovers, mirror frame, focus rings)
- `color-border-hairline`: `#C9CED8` (Subtle 1px card and pill borders with 40-50% opacity)
- `color-glow-pedestal`: `#FF7043` (Hero lighting and pedestal underglow)
---
## 3. Typography
- **Font Family:** `Bricolage Grotesque`, sans-serif
- **Scale:**
  - `Display / Brand`: 24px (font-weight: 700, tracking: -0.03em)
  - `Title 1 (Cards)`: 16px (font-weight: 700, tracking: -0.02em)
  - `Title 2 (Controls)`: 14px (font-weight: 600)
  - `Body`: 13px (font-weight: 500, leading: 1.4)
  - `Caption / Metadata`: 11px (font-weight: 500, color: `#6B7380`)
- **Case:** Sentence case across all UI copy.
---
## 4. Radii, Spacing & Shadows
### Border Radii
- `radius-pill`: `9999px` (Buttons, header pills, category badges)
- `radius-card`: `20px` (Floating product cards)
- `radius-panel`: `24px` (Product focus bottom sheet, modal cards)
- `radius-swatch`: `50%` (Circular color swatches)
### Elevation & Shadows
- `shadow-subtle`: `0 2px 8px rgba(0, 0, 0, 0.04)`
- `shadow-floating`: `0 12px 32px -4px rgba(17, 17, 17, 0.12), 0 4px 12px rgba(17, 17, 17, 0.06)`
- `shadow-glow`: `0 0 24px rgba(47, 107, 255, 0.35)`
---
## 5. UI Component Blueprints
### A. App Header
- **Layout:** Fixed top, left and right edge padding `24px`, vertical `16px`.
- **Left:** Brand wordmark "Drape" + Circular 40px back button (white pill, soft shadow).
- **Center:** Floating breadcrumb pill (`bg-white/70`, `backdrop-blur-md`, text `#6B7380`).
- **Right:** Black pill button for Cart (`#111111`, text `#FFFFFF`, radius `9999px`, hover `#2F6BFF`).
### B. Floating Bottom Card Carousel
- **Position:** Fixed `bottom: 96px`, centered horizontally, horizontal scroll with hidden scrollbars.
- **Card Size:** Min-width `190px`, padding `16px`, background `#FFFFFF`, radius `20px`.
- **Card Content:**
  - Top row: 14px circular color swatch dot + color name (`text-xs`, `#6B7380`).
  - Middle: Product Title (`font-bold`, `text-sm`, `#111111`).
  - Bottom: Price (`font-semibold`, `text-sm`, `#111111`).
- **Border:** `1px solid rgba(201, 206, 216, 0.45)`, turns `#2F6BFF` on hover.
### C. Category Switcher (Footer Pills)
- **Position:** Fixed `bottom: 24px`, centered horizontally.
- **Container:** Rounded pill container with `backdrop-blur-md`, `bg-white/85`, padding `6px`.
- **Item Pills:**
  - Active: Background `#111111`, text `#FFFFFF`, rounded pill.
  - Inactive: Background transparent, text `#111111`, hover text `#2F6BFF`.
### D. Product Focus Card / Bottom Sheet
- **Container:** Desktop right drawer (`width: 380px`), Mobile bottom sheet (`bottom: 24px`, inset `16px`).
- **Surface:** `#FFFFFF` (95% opacity), blur `16px`, radius `24px`, shadow `shadow-floating`.
- **Options:**
  - Color Swatches: 28px circles with 2px border gap, active border `#2F6BFF`.
  - Size Selector: Row of chips (`S`, `M`, `L`, `XL`), active background `#111111`, disabled text grey.
  - CTAs: Primary "Add to cart" (`bg-[#111111]`, text white) + Secondary "Try on" (outline pill).
---
## 6. Custom Cursor Guidelines
- **Dot:** 8px solid `#111111` centered dot.
- **Ring:** 30px ring, 1px border.
- **Hover State:** Expands to 54px, border switches to `#2F6BFF`, background fills with `#2F6BFF/10`.
- **Touch Devices:** Hidden automatically on mobile and touchscreens.
---
## 7. 3D Studio Lighting Defaults
- **Studio Fog & Sky:** `#FCEFED` (Near: 6, Far: 22).
- **Floor:** Color `#F4EAE7`, Roughness `0.22`, Metalness `0.06`, Receive Shadow `true`.
- **Lights:**
  - Key Directional: `position: [6, 12, 6]`, intensity `1.5`, color `#FFF9F7`.
  - Ambient: intensity `0.75`, color `#FFE6E2`.