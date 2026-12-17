# EDUVERSE AI — UI Implementation Plan

Modular component architecture under `src/components/marketing/`:

1. `src/components/marketing/navbar.tsx` — Sticky white navbar, Products dropdown, smooth scroll links, Login, Live Demo, orange `#FF7000` Book a Demo CTA, responsive mobile drawer.
2. `src/components/marketing/hero-section.tsx` — Full-width `#FFF5DF` -> `#EDF4FF` gradient hero with floating circular icons, highlights, and Book a Demo / Live Demo CTAs.
3. `src/components/marketing/about-section.tsx` — Alternating text & visual blocks explaining the unified shared school record & grounded AI.
4. `src/components/marketing/mission-section.tsx` — High-priority `OUR MISSION` cream section with wide rounded visual, SVG dotted connectors, translucent glassmorphism right panel, slider indicators, and 4-column bottom audience bar (`For Schools`, `For Teachers`, `For Students`, `For Parents`) with autoplay + pause-on-hover + click switching.
5. `src/components/marketing/products-showcase.tsx` — Highest-priority 5-product showcase with central circular EDUVERSE AI hub, SVG branching connectors into **Group A: FOR THE SCHOOL** (3 cards: ERP, Master, Labs) and **Group B: FOR STUDENTS AT HOME** (2 cards: Tutor, Kids Tutor), overlapping circular icon badges, pastel backgrounds, custom UI mockups, and bottom-aligned Explore buttons.
6. `src/components/marketing/pricing-section.tsx` — 4 configurable plans (`Essential`, `Smart School`, `Complete Campus`, `Enterprise`).
7. `src/components/marketing/ai-features-section.tsx` — 9 interactive expandable feature category cards.
8. `src/components/marketing/solutions-section.tsx` — 4 interactive audience solution cards.
9. `src/components/marketing/mobile-apps-section.tsx` — 5-product mobile app showcase with device mockups and honest availability labels.
10. `src/components/marketing/live-demo-and-benefits.tsx` — 4-role Live Demo entry + 4-role Benefits grid.
11. `src/components/marketing/onboarding-and-contact.tsx` — 7-Day Onboarding timeline + validated Book a Demo form wired to `/api/public/demo-requests`.
12. `src/components/marketing/footer.tsx` — Complete dark brand footer.
