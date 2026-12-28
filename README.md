# ORBIS — Premium Wealth Analytics Platform

![ORBIS](https://img.shields.io/badge/ORBIS-Wealth%20Analytics-e8c25a?style=for-the-badge)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![License](https://img.shields.io/badge/License-Proprietary-050810?style=for-the-badge)

> **Your wealth, in perfect focus.** A premium, dark-themed marketing site and live dashboard showcase for a fictional wealth analytics platform.

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Usage](#usage)
- [Design System](#design-system)
- [Accessibility](#accessibility)
- [Performance](#performance)
- [Browser Support](#browser-support)
- [Roadmap](#roadmap)
- [License](#license)
- [Contact](#contact)

## Overview

ORBIS is a fully responsive, single-page marketing website paired with an embedded, interactive analytics dashboard. Built with vanilla HTML, CSS, and JavaScript, with zero frameworks and zero build step. It is designed to feel like a premium fintech product: refined typography, subtle motion, and a dark, glassmorphic aesthetic.

The site includes a hero with an animated canvas chart, a live stock ticker, feature cards, a full dashboard mockup with sidebar navigation, security credentials, pricing tiers, testimonials, a validated email capture form, and a comprehensive footer.

## Features

### Marketing Site

- Sticky glassmorphic navigation with mobile hamburger menu and smooth-scroll anchors
- Hero section with animated canvas chart and floating balance badge
- Live ticker of simulated stock movements (auto-scrolling, pauses on hover)
- Feature cards with image hover effects and graceful image-failure fallbacks
- Security section highlighting encryption, FDIC insurance, SEC registration, and SOC 2 compliance
- Pricing tiers (Essential, Premium, Private) with a featured plan highlight
- Testimonials with star ratings and avatar imagery
- Email capture form with client-side validation and success state
- Footer with product, company, and legal link groups

### Embedded Dashboard

- Collapsible sidebar with icon navigation, active states, and a mobile drawer with scrim
- App header with search input, notification/message buttons, and user avatar
- KPI cards with animated count-up values and delta indicators
- Portfolio performance chart (canvas area chart with benchmark comparison)
- Asset allocation donut chart (canvas) with legend
- Recent activity feed with categorized transaction icons

### Technical Highlights

- **Zero dependencies:** no frameworks, no bundlers, no runtime libraries
- CSS custom properties for a consistent, themeable design system
- IntersectionObserver-powered reveal animations with staggered delays
- Canvas-based charts rendered natively (no charting library)
- Reduced-motion support via `prefers-reduced-motion`
- Responsive from 320px upward with mobile-first breakpoints
- Image error handling: failed Unsplash loads degrade to a branded gradient

## Tech Stack

| Layer      | Technology                                         |
| ---------- | -------------------------------------------------- |
| Markup     | HTML5 (semantic)                                   |
| Styling    | CSS3 (custom properties, Grid, Flexbox, `clamp()`) |
| Behavior   | Vanilla JavaScript (ES6+)                          |
| Charts     | HTML5 Canvas API                                   |
| Typography | Google Fonts: Fraunces, Inter, JetBrains Mono      |
| Imagery    | Unsplash (remote, lazy-loaded)                     |

## Project Structure

```text
orbis/
├── index.html          # Single-page markup
├── style.css           # Complete stylesheet (tokens → components → responsive)
├── script.js           # Navigation, charts, reveal animations, form validation
└── README.md
```

## Getting Started

### Prerequisites

- A modern web browser (Chrome, Firefox, Safari, Edge)
- No build tools, package manager, or server required

### Installation

1. Clone or download the project files:

   ```bash
   git clone https://github.com/your-org/orbis.git
   cd orbis
   ```

2. Verify the file structure:

   ```text
   orbis/
   ├── index.html
   ├── style.css
   └── script.js
   ```

3. Open `index.html` directly in your browser, or serve it locally:

   ```bash
   # Python 3
   python -m http.server 8000

   # Node.js (npx)
   npx serve .
   ```

4. Visit `http://localhost:8000` (or the URL printed by your server).

### Deployment

The site is fully static and can be deployed to any static host:

- **GitHub Pages:** push to a `gh-pages` branch or enable Pages in repo settings
- **Netlify / Vercel:** drag and drop the folder or connect the repo
- **Cloudflare Pages:** connect the repo with no build command
- **Any CDN or S3 bucket:** upload the three files

No environment variables or server-side configuration are required.

## Usage

### Navigation

- The top nav links scroll smoothly to `#features`, `#dashboard`, `#security`, `#pricing`, and `#contact`.
- On screens under 900px, the hamburger toggle opens a full-screen menu.
- The dashboard sidebar is static on desktop (≥1000px) and becomes a slide-in drawer on smaller screens, toggled via the menu button in the app header.

### Email Capture Form

- Enter a valid email and submit to trigger the success state.
- Validation runs client-side; no data is transmitted. Wire the submit handler in `script.js` to your backend or email provider (e.g., Mailchimp, ConvertKit) for production use.

### Customization

- **Colors and typography:** edit the `:root` token block at the top of `style.css`.
- **Chart data:** locate the canvas rendering functions in `script.js` and adjust the data arrays.
- **Ticker symbols:** edit the `.ticker__track` markup in `index.html`.
- **Pricing and copy:** all content is inline in `index.html`; search for the relevant section.

## Design System

### Color Tokens

| Token         | Value     | Usage                        |
| ------------- | --------- | ---------------------------- |
| `--bg`        | `#050810` | Page background              |
| `--bg-2`      | `#080d18` | Alternate section background |
| `--surface`   | `#0c1220` | Cards, app frame             |
| `--surface-2` | `#101829` | Elevated surfaces            |
| `--gold`      | `#e8c25a` | Primary accent               |
| `--green`     | `#3dffb0` | Positive delta, success      |
| `--red`       | `#ff5c6c` | Negative delta, errors       |
| `--blue`      | `#5b8cff` | Secondary accent             |
| `--ink`       | `#edf2fa` | Primary text                 |
| `--muted`     | `#8894a8` | Secondary text               |

### Typography

| Role    | Family         | Notes                                  |
| ------- | -------------- | -------------------------------------- |
| Display | Fraunces       | Headings, italic gold gradient accents |
| Body    | Inter          | UI text, paragraphs                    |
| Mono    | JetBrains Mono | Labels, tickers, numerical values      |

### Breakpoints

| Width  | Change                                 |
| ------ | -------------------------------------- |
| 600px  | Hero actions row, form layout          |
| 640px  | KPI grid 4-up, security 2-up           |
| 760px  | Features and testimonials 3-up         |
| 820px  | Pricing 3-up                           |
| 900px  | Nav switches to desktop, hero 2-column |
| 1000px | Dashboard sidebar becomes static       |
| 1024px | Security 4-up                          |

### Motion

- `--ease: cubic-bezier(0.22, 1, 0.36, 1)` used across transitions
- Reveal animations: 0.8s fade + translateY, staggered via `--d`
- All motion is disabled under `prefers-reduced-motion: reduce`

## Accessibility

- Semantic landmarks: `<header>`, `<main>`, `<footer>`, `<nav>`, `<aside>`, `<section>`
- `aria-label`, `aria-expanded`, `aria-controls`, and `aria-current` on interactive controls
- Visible `:focus-visible` outlines using the gold accent
- Canvas elements carry `aria-label` descriptions
- Decorative SVGs and elements marked `aria-hidden="true"`
- Color contrast tuned for the dark theme (primary text `#edf2fa` on `#050810`)
- Keyboard-operable navigation, sidebar, and form
- Reduced-motion media query respected

> **Note:** For production, consider adding a skip-to-content link and auditing dynamic states (e.g., form errors) with a screen reader.

## Performance

- No JavaScript frameworks, so parse and execution cost is minimal
- Lazy-loaded images via `loading="lazy"` and `decoding="async"`
- Font preconnect to `fonts.googleapis.com` and `fonts.gstatic.com`
- Canvas charts rendered at device pixel ratio for crispness
- IntersectionObserver for reveal animations, with no scroll listeners
- CSS-only ticker animation with `transform` (GPU-friendly)
- Image fallback handler prevents broken-image states

> **Tip:** Self-host fonts and images for the fastest possible load and to remove third-party dependencies.

## Browser Support

| Browser                | Supported              |
| ---------------------- | ---------------------- |
| Chrome / Edge          | ✅ Latest 2 versions   |
| Firefox                | ✅ Latest 2 versions   |
| Safari                 | ✅ Latest 2 versions   |
| Mobile Safari / Chrome | ✅ iOS 14+, Android 8+ |

Requires support for CSS custom properties, Grid, `clamp()`, IntersectionObserver, and Canvas 2D, all widely available.

## Roadmap

- [ ] Connect the email form to a real backend or ESP
- [ ] Add a light theme via token overrides
- [ ] Replace simulated chart data with a live API
- [ ] Add a skip-to-content link and full WCAG 2.1 AA audit
- [ ] Self-host fonts and imagery
- [ ] Add Open Graph and Twitter Card meta tags
- [ ] Add a favicon and web app manifest
- [ ] Internationalization (i18n) scaffolding

## License

**Proprietary** — © 2025 ORBIS Financial Systems. All rights reserved.

This project is provided for demonstration and portfolio purposes. The ORBIS brand, copy, and design are fictional. Unauthorized commercial redistribution is prohibited. Contact the author for licensing inquiries.

**Third-party assets:**

- Photography via Unsplash ([Unsplash License](https://unsplash.com/license))
- Fonts via Google Fonts (SIL Open Font License)

## Contact

**ORBIS Financial Systems**

- Website: orbis.example (placeholder)
- Email: hello@orbis.example (placeholder)

> ⚠️ ORBIS is a fictional product. The SEC registration, FDIC insurance, and SOC 2 claims are illustrative and should not be presented as real in any live deployment.

---

<p align="center"><strong>ORBIS</strong> — <em>Your wealth, in perfect focus.</em></p>
