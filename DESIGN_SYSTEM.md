# EDUVERSE AI — Design System

## 1. Color Tokens (CSS Variables in `src/app/globals.css`)

| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--brand-blue` | `#1769E8` | Primary brand blue, ERP accents, primary buttons |
| `--brand-blue-deep` | `#0754C9` | Hover states, deep blue gradients |
| `--brand-green` | `#00B52E` | Eduverse AI Master accent |
| `--brand-cyan` | `#00BDD6` | Eduverse AI Labs accent |
| `--brand-purple` | `#8425EA` | Eduverse AI Tutor accent |
| `--brand-orange` | `#FF7000` | Book a Demo CTA, Mission highlight, Kids Tutor accent |
| `--bg-cream` | `#FFF5DF` | Hero warm gradient & Our Mission background |
| `--bg-light-blue` | `#EDF4FF` | Hero cool gradient & AI Features tint |
| `--bg-white` | `#FFFFFF` | Navbar & clean surface |
| `--bg-light-gray` | `#F7F8FA` | Section alternation |
| `--card-erp` | `#EAF2FF` | ERP card pastel background |
| `--card-master` | `#EAF9EC` | AI Master card pastel background |
| `--card-labs` | `#E4F9FC` | AI Labs card pastel background |
| `--card-tutor` | `#F4E9FF` | AI Tutor card pastel background |
| `--card-kids` | `#FFF0E5` | AI Kids Tutor card pastel background |

---

## 2. Typography

- **Font Family**: `Plus Jakarta Sans` (loaded via `next/font/google` in `src/app/layout.tsx`, mapped to `--font-sans`).
- **Scale**:
  - Hero H1: `clamp(2.25rem, 4.5vw, 3.75rem)`, `font-weight: 800`, `line-height: 1.12`.
  - Section H2: `clamp(1.75rem, 3vw, 2.5rem)`, `font-weight: 800`, `line-height: 1.2`.
  - Card Title: `1.25rem`, `font-weight: 700`.
  - Body: `0.95rem–1.05rem`, `line-height: 1.6`.

---

## 3. Radii, Shadows & Glassmorphism

- **Card Radius**: `20px` (`rounded-[20px]`) for product cards; `28px` (`rounded-[28px]`) for Mission hero container.
- **Pill / CTA Radius**: `9999px` (`rounded-full`) for capsule badges and primary CTAs.
- **Glass Panel**: `bg-white/80 backdrop-blur-xl border border-white/60 shadow-xl`.
