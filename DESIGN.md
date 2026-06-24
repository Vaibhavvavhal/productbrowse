---
name: ProductBrowse Identity
colors:
  surface: '#f8f9ff'
  surface-dim: '#cbdbf5'
  surface-bright: '#f8f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eff4ff'
  surface-container: '#e5eeff'
  surface-container-high: '#dce9ff'
  surface-container-highest: '#d3e4fe'
  on-surface: '#0b1c30'
  on-surface-variant: '#464554'
  inverse-surface: '#213145'
  inverse-on-surface: '#eaf1ff'
  outline: '#767586'
  outline-variant: '#c7c4d7'
  surface-tint: '#494bd6'
  primary: '#4648d4'
  on-primary: '#ffffff'
  primary-container: '#6063ee'
  on-primary-container: '#fffbff'
  inverse-primary: '#c0c1ff'
  secondary: '#565e74'
  on-secondary: '#ffffff'
  secondary-container: '#dae2fd'
  on-secondary-container: '#5c647a'
  tertiary: '#595c5e'
  on-tertiary: '#ffffff'
  tertiary-container: '#727577'
  on-tertiary-container: '#fbfdff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#e1e0ff'
  primary-fixed-dim: '#c0c1ff'
  on-primary-fixed: '#07006c'
  on-primary-fixed-variant: '#2f2ebe'
  secondary-fixed: '#dae2fd'
  secondary-fixed-dim: '#bec6e0'
  on-secondary-fixed: '#131b2e'
  on-secondary-fixed-variant: '#3f465c'
  tertiary-fixed: '#e0e3e5'
  tertiary-fixed-dim: '#c4c7c9'
  on-tertiary-fixed: '#191c1e'
  on-tertiary-fixed-variant: '#444749'
  background: '#f8f9ff'
  on-background: '#0b1c30'
  surface-variant: '#d3e4fe'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-sm:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0.05em
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 28px
    fontWeight: '600'
    lineHeight: 36px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 4px
  xs: 0.25rem
  sm: 0.5rem
  md: 1rem
  lg: 1.5rem
  xl: 2.5rem
  container-max: 1280px
  gutter: 24px
---

## Brand & Style
The design system is engineered for a modern SaaS product catalog, focusing on clarity, speed, and professional utility. The brand personality is **authoritative yet accessible**, prioritizing content over decoration. 

The aesthetic follows a **Modern Corporate** direction: high-contrast surfaces, generous whitespace, and precise geometry. It utilizes a layered approach where the primary interface remains clean and functional, while subtle interactions (like hover lifts) provide a tactile, premium feel. The target audience includes procurement officers, product managers, and retail partners who require an efficient, reliable tool for browsing large datasets.

## Colors
This design system utilizes a high-contrast palette to establish clear hierarchy and legibility.

- **Primary (Indigo):** Used for call-to-action buttons, active states, and focus indicators.
- **Secondary (Deep Navy):** Reserved for high-contrast dark backgrounds, headers, and primary text to ensure maximum readability.
- **Tertiary (Slate):** Soft background greys used for the application canvas and input fields to reduce eye strain.
- **Surface (White):** All product cards and content containers must use pure white to pop against the slate backgrounds.

## Typography
The system relies exclusively on **Inter** to maintain a systematic, utilitarian aesthetic. 

- **Hierarchy:** Use `display-lg` sparingly for landing hero sections. `headline-md` is the standard for product titles within cards.
- **Utility:** `label-md` uses a slight tracking increase and uppercase styling for category headers and sidebar labels to distinguish them from body content.
- **Readability:** Body text should maintain a 1.5x line height ratio to ensure long descriptions are easily scannable.

## Layout & Spacing
The layout follows a **Fixed Grid** model on desktop and a **Fluid Grid** on mobile.

- **Grid System:** A 12-column grid with 24px gutters is standard for the main content area. 
- **Sidebar:** The filter sidebar is fixed at 280px width, while the product gallery fluidly adjusts to fill the remaining span.
- **Breakpoints:**
  - **Mobile (<768px):** 1-column layout, 16px margins.
  - **Tablet (768px - 1024px):** 2-column card grid, 24px margins.
  - **Desktop (>1024px):** 3 or 4-column card grid depending on sidebar state.

## Elevation & Depth
Depth is created through a combination of **Tonal Layering** and **Ambient Shadows**.

- **Level 0 (Base):** The main application background (Slate-50) is the lowest layer.
- **Level 1 (Surface):** Product cards and sidebar modules use a White surface.
- **Level 2 (Hover):** When interacting with cards, apply an "Ambient Lift"—a shadow with a 12px blur and 4% opacity (Indigo-tinted) and a -4px Y-axis offset.
- **Navigation:** The top header uses a subtle bottom border (`1px solid #E2E8F0`) rather than a shadow to maintain a flat, modern look.

## Shapes
The shape language is consistently rounded to soften the corporate aesthetic.

- **Cards & Containers:** All main surface containers must use a **12px (0.75rem)** corner radius.
- **Inputs & Buttons:** Smaller elements like search bars and buttons use an **8px (0.5rem)** radius.
- **Interactive Elements:** Use the `rounded-lg` (16px) tokens for larger modal components or floating action menus.

## Components

### Product Cards
- **Structure:** 12px corner radius, white background, 1px subtle border (#F1F5F9).
- **Interaction:** On hover, the card lifts -4px and the border color shifts to Indigo-100.
- **Content:** Top-aligned image, followed by title (Headline-sm) and price (Body-md Bold).

### Category Pills / Badges
- **Styling:** Pill-shaped (999px radius). Use Indigo-50 background with Indigo-600 text.
- **Sizing:** Vertical padding of 4px and horizontal padding of 12px.

### Header
- **Layout:** Sticky position. Contains a global search bar with a light grey background (#F1F5F9) and a 48px height.
- **Controls:** Right-aligned icons for mode toggling and user profile, utilizing ghost button styles (no border/background until hover).

### Sidebar & Pagination
- **Filters:** Grouped by "Accordion" modules. Use 14px text for filter labels.
- **Pagination:** Simple numeric list. The active state uses a solid Indigo background with white text; inactive states use a transparent background with Slate-600 text.

### Buttons
- **Primary:** Solid Indigo background, white text, 8px radius.
- **Secondary:** White background, Slate-200 border, Deep Navy text.