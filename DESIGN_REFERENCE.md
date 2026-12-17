# EDUVERSE AI — Design Reference Analysis

Reference Target: `https://skolarbot.com/` (studied via public website structure and detailed visual specifications).
Note: No image attachments were supplied in the prompt session, so visual geometry, palette, and section composition are anchored to our `skolarbot.com` functional research and the exact visual specifications in the design brief.

---

## 1. Existing Repository Audit
- **Framework**: Next.js 15.1.7 (App Router), React 19, TypeScript strict (`tsconfig.json`).
- **Styling**: Tailwind CSS v4 (`@tailwindcss/postcss`), `clsx`, `tailwind-merge`, `class-variance-authority`.
- **Icons & Charts**: `lucide-react`, `recharts`.
- **Animation**: `framer-motion` (newly added for smooth entrance, hover, dropdown, and slider transitions, respecting `prefers-reduced-motion`).
- **Backend/Auth Preserved**: All 73 routes, PostgreSQL + Prisma schema, RBAC, 6 role portals, and 8 Vitest tests remain untouched and preserved.

---

## 2. Reference Section & Layout Breakdown

| Section | Background | Key Proportions & Visual Structure |
| :--- | :--- | :--- |
| **Header & Navbar** | `#FFFFFF` sticky (`h-16` / `64px`) | Left: EDUVERSE AI logo; Middle: `Home`, `About Us`, `Our Mission`, `Products` (dropdown), `AI Features`, `Solutions`, `Get the App`; Right: `Login`, `Live Demo`, orange `#FF7000` `Book a Demo` button. |
| **Hero Section** | Cream (`#FFF5DF`) to Light Blue (`#EDF4FF`) gradient | Full-width spacious hero, large `clamp()` bold heading, AI-first messaging, `Book a Demo` + `Live Demo` CTAs, floating circular icons & product highlights. |
| **About Us** | `#FFFFFF` | Brand introduction, unified shared school record, connected portals, grounded AI learning, alternating text & visual blocks. |
| **Our Mission** | Warm Cream (`#FFF5DF`) | Centered outlined capsule `OUR MISSION`; wide rounded photographic/illustrated hero container; Left: student + AI lightbulb + floating School/Teacher/Student/Parent icons with SVG dotted connectors; Right: translucent glassmorphism panel with orange decorative line, bold heading with orange keywords, description, slider indicators; Bottom: 4-column glassmorphism bar (`For Schools`, `For Teachers`, `For Students`, `For Parents`) with autoplay + pause-on-hover + click switching. |
| **Five Product Showcase** | `#F7F8FA` / `#FFFFFF` | Central circular EDUVERSE AI hub at top -> SVG branching connector lines into **Group A: FOR THE SCHOOL** (3 equal cards: ERP `#1769E8`/`#EAF2FF`, Master `#00B52E`/`#EAF9EC`, Labs `#00BDD6`/`#E4F9FC`) and **Group B: FOR STUDENTS AT HOME** (2 equal cards: Tutor `#8425EA`/`#F4E9FF`, Kids Tutor `#FF7000`/`#FFF0E5`). Each card has an overlapping floating circular icon badge, pastel background, thin colored border, colored title, "Used by / Paid by" metadata, realistic UI mockup, and bottom-aligned Explore button. |
| **Pricing** | `#FFFFFF` | 4 configurable plans: `Essential`, `Smart School`, `Complete Campus`, `Enterprise`, with included product badges, feature comparison, `Get Started` & `Contact Sales`. |
| **AI Features** | `#EDF4FF` / `#FFFFFF` | 9 interactive expandable category cards (`Flagship AI solutions`, `Academics and Learning`, `Admissions and Certificates`, `Attendance and Discipline`, `Finance and Fees`, `Communication and Community`, `Operations and Facilities`, `HR and Staff`, `Reports and Analytics`). |
| **Solutions** | `#F7F8FA` | 4 distinct audience cards (`Schools`, `Teachers`, `Parents`, `Students`) with benefits, capabilities, product recommendations, and Explore links. |
| **Mobile Apps** | `#FFFFFF` | 5-product mobile showcase (`ERP`, `AI Tutor`, `AI Master`, `AI Kids Tutor`, `AI Labs`) with device mockups, feature highlights, and honest "Coming Soon / Store Availability" labels (no fake store links). |
| **Live Demo & Benefits** | `#EDF4FF` & `#FFFFFF` | Interactive 4-role demo launcher (`Principal`, `Staff`, `Student`, `Parent`) + 4-role benefits grid. |
| **7-Day Onboarding** | `#FFF5DF` | Connected timeline: Day 1 Kick-off, Day 2–3 Data migration, Day 4–5 Staff training, Day 6 Parent onboarding, Day 7 Go live. |
| **Book a Demo** | `#FFFFFF` | Validated form (`Full name`, `Work email`, `School name`, `Phone number`) wired to `/api/public/demo-requests`. |
| **Footer** | `#0B132B` dark brand footer | Logo, Product links, Company, Solutions, Contact, Social, Privacy & Terms, Copyright. |
