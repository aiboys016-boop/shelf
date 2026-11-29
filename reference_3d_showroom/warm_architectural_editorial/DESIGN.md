---
name: Warm Architectural Editorial
colors:
  surface: '#fff8f7'
  surface-dim: '#e4d7d5'
  surface-bright: '#fff8f7'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#fef1ef'
  surface-container: '#f8ebe9'
  surface-container-high: '#f2e5e3'
  surface-container-highest: '#ece0de'
  on-surface: '#201a19'
  on-surface-variant: '#444748'
  inverse-surface: '#362f2e'
  inverse-on-surface: '#fbeeec'
  outline: '#747878'
  outline-variant: '#c4c7c7'
  surface-tint: '#5f5e5e'
  primary: '#000000'
  on-primary: '#ffffff'
  primary-container: '#1c1b1b'
  on-primary-container: '#858383'
  inverse-primary: '#c8c6c5'
  secondary: '#004fda'
  on-secondary: '#ffffff'
  secondary-container: '#2b69fd'
  on-secondary-container: '#fefbff'
  tertiary: '#000000'
  on-tertiary: '#ffffff'
  tertiary-container: '#3a0a00'
  on-tertiary-container: '#df592e'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#e5e2e1'
  primary-fixed-dim: '#c8c6c5'
  on-primary-fixed: '#1c1b1b'
  on-primary-fixed-variant: '#474646'
  secondary-fixed: '#dbe1ff'
  secondary-fixed-dim: '#b5c4ff'
  on-secondary-fixed: '#00174d'
  on-secondary-fixed-variant: '#003cac'
  tertiary-fixed: '#ffdbd0'
  tertiary-fixed-dim: '#ffb59f'
  on-tertiary-fixed: '#3a0a00'
  on-tertiary-fixed-variant: '#852300'
  background: '#fff8f7'
  on-background: '#201a19'
  surface-variant: '#ece0de'
  surface-white: '#FFFFFF'
  bg-tint: '#FCEFED'
  studio-floor: '#F4EAE7'
  dunes-slate: '#7E879E'
  text-muted: '#6B7380'
  text-disabled: '#9CA3AF'
  border-hairline: rgba(201, 206, 216, 0.45)
  glow-pedestal: '#FF7043'
  pedestal-light: '#FF8A65'
typography:
  headline-lg:
    fontFamily: Bricolage Grotesque
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
    letterSpacing: -0.03em
  headline-lg-mobile:
    fontFamily: Bricolage Grotesque
    fontSize: 20px
    fontWeight: '700'
    lineHeight: 28px
    letterSpacing: -0.02em
  title-md:
    fontFamily: Bricolage Grotesque
    fontSize: 16px
    fontWeight: '700'
    lineHeight: 22px
    letterSpacing: -0.02em
  title-sm:
    fontFamily: Bricolage Grotesque
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
  body-md:
    fontFamily: Bricolage Grotesque
    fontSize: 13px
    fontWeight: '500'
    lineHeight: 18px
  label-sm:
    fontFamily: Bricolage Grotesque
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 14px
rounded:
  sm: 0.5rem
  DEFAULT: 1rem
  md: 1.5rem
  lg: 2rem
  xl: 3rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-lg: 1.5rem
  margin: 1rem
  margin-md: 1.5rem
  space-xs: 0.375rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
---

# Drape — Design System & UI Specification (`DESIGN.md`)
## 1. Brand & Core Philosophy
- **Identity:** Modern 3D walk-through architectural fashion showroom ("Drape").
- **Look & Feel:** Clean editorial layout, minimal typography, soft warm-tint studio lighting, tactile floating pill controls, frosted glass containers.
- **Rules:** Sentence case only (no ALL-CAPS headers or buttons). No heavy drop-shadows or cluttered borders.
---
## 2. Color Palette & Tokens
### Base & Surfaces
- `color-surface-white`: `#FFFFFF` (Panels, active cards, sheets)
- `color-bg-tint`: `#FCEFED` (Warm pink/peach studio background and fog canvas)
- `color-studio-peach`: `#FCEFED` (3D studio background and fog for warm rooms)
- `color-studio-floor`: `#F4EAE7` (Studio reflective floor)
- `color-dunes-slate`: `#7E879E` (Outdoor moody overcast room)
### Typography & Ink
- `color-text-primary`: `#111111` (Headings, primary CTA, dark icons)
- `color-text-muted`: `#6B7380` (Subtitles, prices, secondary labels)
- `color-text-disabled`: `#9CA3AF` (Out of stock items)
### Accents & Focus
- `color-accent-blue`: `#2F6BFF` (Active states, link hovers, mirror frame, focus rings)
- `color-border-hairline`: `rgba(201, 206, 216, 0.45)` (Subtle 1px card and pill borders)
- `color-glow-pedestal`: `#FF7043` (Hero lighting and pedestal underglow)
- `color-pedestal-light`: `#FF8A65` (Peach point light glow)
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
---
## 7. 3D Studio Lighting Defaults
- **Studio Fog & Sky:** `#FCEFED` (Near: 6, Far: 22).
- **Floor:** Color `#F4EAE7`, Roughness `0.22`, Metalness `0.06`, Receive Shadow `true`.
- **Lights:**
  - Key Directional: `position: [6, 12, 6]`, intensity `1.5`, color `#FFF9F7`.
  - Ambient: intensity `0.75`, color `#FFE6E2`.