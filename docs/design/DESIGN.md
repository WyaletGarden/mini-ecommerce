---
name: NovaStore Design System
colors:
  surface: '#faf8ff'
  surface-dim: '#d2d9f4'
  surface-bright: '#faf8ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f2f3ff'
  surface-container: '#eaedff'
  surface-container-high: '#e2e7ff'
  surface-container-highest: '#dae2fd'
  on-surface: '#131b2e'
  on-surface-variant: '#434655'
  inverse-surface: '#283044'
  inverse-on-surface: '#eef0ff'
  outline: '#737686'
  outline-variant: '#c3c6d7'
  surface-tint: '#0053db'
  primary: '#004ac6'
  on-primary: '#ffffff'
  primary-container: '#2563eb'
  on-primary-container: '#eeefff'
  inverse-primary: '#b4c5ff'
  secondary: '#006c4a'
  on-secondary: '#ffffff'
  secondary-container: '#82f5c1'
  on-secondary-container: '#00714e'
  tertiary: '#784b00'
  on-tertiary: '#ffffff'
  tertiary-container: '#996100'
  on-tertiary-container: '#ffeedd'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dbe1ff'
  primary-fixed-dim: '#b4c5ff'
  on-primary-fixed: '#00174b'
  on-primary-fixed-variant: '#003ea8'
  secondary-fixed: '#85f8c4'
  secondary-fixed-dim: '#68dba9'
  on-secondary-fixed: '#002114'
  on-secondary-fixed-variant: '#005137'
  tertiary-fixed: '#ffddb8'
  tertiary-fixed-dim: '#ffb95f'
  on-tertiary-fixed: '#2a1700'
  on-tertiary-fixed-variant: '#653e00'
  background: '#faf8ff'
  on-background: '#131b2e'
  surface-variant: '#dae2fd'
typography:
  display:
    fontFamily: Plus Jakarta Sans
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.03em
  display-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 26px
    letterSpacing: '0'
  title-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
    letterSpacing: '0'
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 26px
    letterSpacing: -0.01em
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 22px
    letterSpacing: '0'
  body-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 18px
    letterSpacing: '0'
  label-lg:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0.01em
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '600'
    lineHeight: 14px
    letterSpacing: 0.02em
  price-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 22px
    fontWeight: '700'
    lineHeight: 28px
    letterSpacing: -0.01em
  price-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '700'
    lineHeight: 22px
    letterSpacing: '0'
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1.5rem
  gutter-mobile: 1rem
  margin: 2rem
  margin-mobile: 1rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
---

## Brand & Style

This design system defines an elevated, contemporary digital storefront tailored for curated lifestyle technology, personal gadgets, and modern workspace essentials. The brand personality balances architectural restraint with accessible warmth: precise, confident, frictionless, and forward-looking.

Targeted at design-conscious urban consumers and digital professionals in Vietnam, the aesthetic avoids visual clutter, aggressive banners, or discount-heavy noise. The interface prioritizes spacious galleries, crisp contrast, refined product showcases, and clear micro-interactions. The emotional response is centered on trust, effortless discovery, and the delight of acquiring high-grade, thoughtful tools for modern living.

### Design Movement: Modern Technical Minimalism

The design system combines **Clean Modern Minimalism** with subtle utilitarian accents. Visual hierarchy is established through precise typographic scale, disciplined grid alignment, hairline borders (`1px`), and gentle ambient diffusion rather than heavy physical skeuomorphism.

## Colors

The palette grounds high-tech vibrancy in warm, organic neutrals to prevent digital fatigue while ensuring clear call-to-action dominance.

- **Primary (`#2563eb` - Deep Electric Blue):** Drives key transactional actions, navigation anchors, active state highlights, and conversion triggers.
- **Secondary (`#059669` - Emerald Green):** Used selectively for success notifications, in-stock badges, and verified purchase flags.
- **Tertiary (`#f59e0b` - Warm Amber):** Reserved for limited stock alerts, promotional badges (Flash Sale, Ưu đãi), and ratings.
- **Neutrals (`#0f172a` Slate Base):** High-contrast typography paired with neutral canvas layers:
  - Surface Pure: `#ffffff`
  - Surface Subdued (Warm Stone): `#f8fafc`
  - Border Hairline: `#e2e8f0`
  - Text Primary: `#0f172a`
  - Text Secondary: `#64748b`
  - Text Muted: `#94a3b8`

Semantic application mandates that destructive states use Crimson (`#dc2626`), applied with soft background tinting (`#fef2f2`) for contextual alerts.

## Typography

The type system blends the geometry of **Plus Jakarta Sans** for headlines and branding with the neutrality and legibility of **Inter** for microcopy, product metadata, and continuous text.

- **Vietnamese Diacritics Care:** Both fonts support comprehensive Vietnamese glyph sets. Font metrics accommodate tone marks without clipping (`line-height` is maintained at a minimum of 1.4x for body copy).
- **Price Displays:** Prices use `Plus Jakarta Sans` in bold weights paired with the lowercase currency unit `đ` formatted as superscript or inline body small (e.g., `1.890.000 đ`).
- **Hierarchy Rules:** Display and headline levels are strictly sentence case, avoiding full uppercase blocks to maintain an approachable, editorial tone.

## Layout & Spacing

The layout model is anchored on an 8-point base grid for macro-spacing and a 4-point sub-grid for internal component alignment.

- **Grid Systems:**
  - **Desktop (≥ 1024px):** 12-column responsive grid, max-width `1280px` centered, `gutter: 1.5rem`, `margin: 2rem`. Product listings render in 4-column or 3-column configurations.
  - **Tablet (768px - 1023px):** 8-column grid, `gutter: 1rem`, `margin: 1.5rem`. Product listings collapse to 2 or 3 columns.
  - **Mobile (< 768px):** 4-column grid, `gutter-mobile: 1rem`, `margin-mobile: 1rem`. Product cards default to a 2-column compact grid or full-width vertical list.
- **Section Margins:** High-density discovery sections (category carousels, featured collections) use `space-xl` for breathing room between module boundaries.

## Elevation & Depth

Visual depth avoids dense black dropshadows, relying on soft ambient light occlusion and subtle borders:

- **Level 0 (Flat Canvas):** `#ffffff` or `#f8fafc`. Defined purely by `1px solid #e2e8f0` dividers.
- **Level 1 (Card & Module Resting):** `box-shadow: 0 1px 3px 0 rgba(15, 23, 42, 0.05), 0 1px 2px -1px rgba(15, 23, 42, 0.03);` bounded by a `1px solid #f1f5f9` structural frame.
- **Level 2 (Hover & Popover):** `box-shadow: 0 10px 15px -3px rgba(15, 23, 42, 0.06), 0 4px 6px -4px rgba(15, 23, 42, 0.03);` with card translation `translateY(-2px)` for interactive feedback.
- **Level 3 (Slide-over Cart & Floating Sheets):** `box-shadow: -8px 0 24px -4px rgba(15, 23, 42, 0.08);` paired with a backdrop blur `backdrop-filter: blur(6px)` and overlay `rgba(15, 23, 42, 0.35)`.
- **Level 4 (Modal Dialogs & Confirmation Overlays):** `box-shadow: 0 20px 25px -5px rgba(15, 23, 42, 0.1), 0 8px 10px -6px rgba(15, 23, 42, 0.04);`.

## Shapes

The geometric framework follows a balanced `roundedness: 2` (base radius of `0.5rem` / `8px`):

- **Micro Elements (Tags, Badges, Steppers):** `rounded` (6px - 8px) for structural cohesion.
- **Core Elements (Buttons, Input Fields, Product Cards):** `rounded-lg` (12px / `0.75rem`) to convey modern craftsmanship without feeling toy-like.
- **Surfaces & Containers (Modals, Flyout Drawers, Checkout Panels):** `rounded-xl` (16px / `1rem`).
- **Interactive Pills (Status chips, Filter pills):** Full circular pill geometry (`9999px`) where continuous filtering or category switching occurs.

## Components

All microcopy is implemented in authentic Vietnamese terminology.

### 1. Buttons

- **Primary:** High-emphasis `#2563eb` fill, `#ffffff` text, font weight 600. Hover: `#1d4ed8`. Active: scale `0.98`. Copy example: `Thêm vào giỏ hàng`, `Thanh toán ngay`.
- **Secondary / Ghost:** Transparent fill with `1px solid #e2e8f0`, text `#0f172a`. Hover: background `#f8fafc`, border `#cbd5e1`. Copy example: `Xem chi tiết`, `Tiếp tục mua sắm`.
- **Floating Cart Button:** Persistent mobile bottom bar with fixed checkout CTA and dynamic item counters.

### 2. Product Cards

- **Structure:** Clean 1:1 or 4:5 aspect ratio image container with a `#f8fafc` image backing, subtle `1px solid #f1f5f9` frame, and floating top badges.
- **Badges:**
  - In stock: Soft green background (`#ecfdf5`), green text (`#059669`), text: `Còn hàng`.
  - Flash Sale: Deep electric blue or amber pill: `-25%` or `Ưu đãi`.
  - Low stock warning: Soft amber background (`#fffbeb`), amber text (`#d97706`), text: `Chỉ còn 2 sản phẩm`.
- **Footer Metadata:** Dual typography line containing brand tag (`label-sm`), item name (`title-md`), star rating with count (`★ 4.9 (128)`), and current price (`price-md`) alongside strikethrough original price.

### 3. Filters & Search Bar

- **Search Bar:** Large surface input with trailing keyboard shortcut indicator (`⌘K` or `Enter`), leading search icon, instant clear button, and live autocomplete flyout. Placeholder: `Tìm kiếm sản phẩm, phụ kiện, thiết bị...`
- **Filter Chips:** Pill-shaped toggles (`rounded-full`). Active state: solid `#0f172a` background with white text. Inactive state: white background with `#e2e8f0` border and `#475569` text.

### 4. Slide-Over Cart (Giỏ hàng)

- **Drawer Structure:** Slide-over from the right on desktop (`420px` width), bottom sheet on mobile.
- **Quantity Stepper:** Compact grouped control with minus (`-`), quantity display (`body-md`), and plus (`+`). Border `1px solid #e2e8f0`, hover feedback on triggers.
- **Cart Summary:** Subtotal breakdown, shipping estimate (`Miễn phí vận chuyển`), and primary button: `Tiến hành đặt hàng`.

### 5. Checkout Multi-Step Inputs & Form Validation

- **Input Fields:** Floating label or fixed clear label (`label-md`). Height `48px`. Default border `#e2e8f0`. Focus border `#2563eb` with `3px` focus ring `rgba(37, 99, 235, 0.15)`.
- **Validation Messages:** Inline below field. Error: Crimson icon with text `Vui lòng nhập số điện thoại hợp lệ`. Success: Subtle emerald checkmark.
- **Field Groups:**
  1. `Thông tin giao hàng` (Họ tên, Số điện thoại, Địa chỉ nhận hàng).
  2. `Phương thức vận chuyển` (Giao hàng tiêu chuẩn, Giao hỏa tốc 2H).
  3. `Phương thức thanh toán` (Chuyển khoản VietQR, Thẻ quốc tế, COD).

### 6. Order Confirmation Receipt (Xác nhận đơn hàng)

- **Card Hierarchy:** Contained elevated receipt view. Top emerald circle check icon (`Đơn hàng đã được xác nhận!`).
- **Data Matrix:** Mã đơn hàng (`#NS-89241`), thời gian đặt, phương thức thanh toán đã chọn, và chi tiết địa chỉ nhận hàng.
- **Action Group:** Dual action split: `Xem chi tiết đơn hàng` (Secondary) và `Tiếp tục mua hàng` (Primary).

## Mini E-Commerce implementation alignment

This file preserves the original Stitch design direction. Its marketing copy,
example data, and proposed workflows are visual reference material. The
implementation follows this precedence: original assignment requirements,
business rules, existing architecture, this design system, then the exported
screens and prototypes.

### Adopted and adapted

- Adopt the blue, slate, white, and restrained green/amber/red palette,
  spacious surfaces, rounded controls, subtle borders, and clear typography
  hierarchy. Inter and Plus Jakarta Sans are preferred, with system sans-serif
  fallbacks. No local font files were supplied and no external font request is
  added, so current rendering uses the available system fallback.
- The app uses DummyJSON product data and USD prices formatted to two decimal
  places. Project pricing rules remain authoritative: $5 shipping below $100,
  free shipping at or above $100, and `JUNIOR10` discounts 10% of subtotal up
  to $20 without discounting shipping.
- Keep `/cart` and `/checkout` as separate routes. Order placement is a future
  simulated workflow; no real payment or backend integration is implied.
- Success green remains a semantic status color. Warning, muted, and status
  foregrounds use darker shades where needed for readable contrast.

### Excluded until separately required

Do not treat prototype prices, stock claims, discounts, ratings, reviews,
brands, shipping promises, certifications, Vietnamese copy, payment options,
or order identifiers as real application data. Search, filters, sorting,
pagination, wishlist, variants, cart/pricing/checkout behavior, and order
creation remain deferred to their assigned phases. Static HTML files in
`prototypes/` are references only and are not Vite production entries.
