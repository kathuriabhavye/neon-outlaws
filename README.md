# Neon Outlaws

Neon Outlaws is an original, GTA-inspired frontend concept set in Solara Bay, a fictional coastal city. It is an independent fan project and is unaffiliated with Rockstar Games. The site is a portfolio demo with its own setting, characters, vehicles and artwork.

## Run locally

Requires Node.js 22.13+ on the 22.x line, or Node.js 24+, and npm.

~~~sh
npm ci
npm run dev
~~~

Open http://localhost:5173. Use Ctrl + K or Cmd + K to search the site.

~~~sh
npm run lint
npm run build
npm run preview
~~~

The production build is in `dist/`. Serve it at the origin root and configure the host to rewrite application routes to `index.html`. Set the absolute Open Graph image URL for the final public origin if you deploy the project.

## What you can do

- Explore seven districts through an interactive map with filters, zoom, mission markers and an optional Three.js terrain view.
- Switch among three character dossiers and browse eight fictional vehicles. Filter, sort, favourite, compare up to three vehicles and save them to your garage.
- Compare vehicle specifications side by side, including at narrow mobile widths. The table highlights the highest performance figures, and **Copy comparison link** creates a URL that opens the selected comparison directly.
- Work through six mission types, unlock a prerequisite mission and earn XP, levels and achievements. Try the five-star wanted scanner on the homepage.
- Watch the silent concept trailer and browse the filterable, keyboard-controlled gallery. Browse fictional news, patch notes and events.
- Filter the six-product store, save a wishlist, manage cart quantities and confirm a simulated order without entering payment or shipping details.
- Share filtered views from the store, news archive and garage by copying the URL. Store and news detail pages opened from those lists remember the filters to return to, and every list includes a result count and a clear-filters action.
- Change your username, avatar, day or night appearance, contrast and ambient audio volume. Solara FM is a browser-synthesised station that starts after an explicit action and begins muted on every fresh page load.

## Project layout

| Directory | Purpose |
| --- | --- |
| `src/pages`, `src/layouts` | Lazy-loaded routes and the application shell |
| `src/components`, `src/features` | Shared UI and feature-specific interactions |
| `src/data`, `src/types` | Typed, replaceable world and catalogue datasets |
| `src/context`, `src/hooks`, `src/utils` | Browser persistence, progression, formatting and audio |
| `src/styles`, `src/animations` | Design tokens, responsive styling, GSAP and Lenis |
| `src/assets`, `public/art` | Original brand mark, WebP artwork and concept trailer |
| `tests`, `docs/screenshots` | Playwright scenarios and captured screens |

The project uses React, TypeScript, Vite, Tailwind CSS, React Router, Motion, GSAP ScrollTrigger, Lenis, Lucide and Three.js. Lenis is included as a local npm dependency to make its browser core reproducible in restricted environments. Its upstream notice is in `vendor/lenis/LICENSE`.

## Browser tests

~~~sh
npx playwright install chromium
npm test
~~~

The suite runs desktop and touch-mobile viewports. Set `PLAYWRIGHT_CHANNEL=chrome` or `PLAYWRIGHT_CHANNEL=msedge` to use an installed browser. Set `PLAYWRIGHT_BASE_URL` to run the same suite against an already-running preview build.

## Verification performed

- A clean offline dependency install, TypeScript production build and ESLint all passed on Windows.
- All 20 Playwright tests passed against the production preview in Google Chrome 158, covering desktop and touch-mobile navigation, content routes, console and asset errors, keyboard search and gallery controls, vehicle comparison, checkout, settings and progress persistence.
- Vehicle comparison checks cover the three-vehicle limit, reloads, direct links, the system clipboard, manual copying when clipboard permission is denied, and a 320-pixel layout without horizontal scrolling.
- The browsing regression also passed in Microsoft Edge 157 on desktop and in touch emulation. It checks fast typing, filtered URLs, browser Back, returning from a reloaded product page and closing vehicle specifications without losing filters.
- The keyboard regressions check that focus stays in search while choosing results, returns to its opener on Escape, and moves to the main content after navigation. Checkout checks confirm that the safe action receives focus first. These interactions follow the [WAI combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/) and [modal dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) patterns.
- Chrome made one request for the 187 KB hero image on a direct homepage visit and skipped that request when opening a news article directly.
- Responsive checks covered 320, 390, 768, 1024, 1440 and 1920 pixel widths. Browser captures covered 15 routes at desktop and mobile sizes. The WebGL terrain rendered and rotated in Edge.
- A single unthrottled production-preview sample recorded homepage LCP of 0.97 s on desktop and 1.01 s in mobile emulation. These localhost timings describe this machine. Lighthouse was unavailable.

## Demo limits

Progress, settings, orders and wishlists live in the current browser. The newsletter stores a local subscription flag and discards the entered address. The game features and news describe the fictional setting. The trailer is a silent animated montage of original concept stills, and the garage uses rendered vehicle art. The interactive district terrain requires WebGL. Standard map exploration remains available across devices.

See [the artwork notes](docs/ARTWORK.md) for the original asset prompts and [the screenshots](docs/screenshots) for desktop and mobile captures.
