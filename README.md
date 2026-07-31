# Gotham City Billiards Club — Website

A dark, Gotham-styled, mobile-first website for **Gotham City Billiards Club**,
Brooklyn's premier pool hall for over 20 years.

**93 Avenue U, Brooklyn, NY 11223 · (718) 714-1002**

## Features

- **Dark Gotham design** — art-deco Cinzel typography, gold-on-black palette,
  animated skyline with flickering windows, sweeping spotlight, and floating billiard balls
- **Table reservations** — 3-step booking flow with table-type picker
  (14 Diamond Pro/Am, 2 Brunswick Gold Crown III, private ping pong room),
  per-table selection grid, hours-aware time slots, validation, and an animated
  confirmation modal with booking reference
- **Mobile-first** — designed for phones first, with tablet/desktop enhancements
  at 640px and 920px breakpoints; slide-in mobile nav
- **Animations** — scroll-reveal sections, animated stat counters, gold shimmer
  headline, cue-strike accent, specials ticker, parallax hero balls,
  all respecting `prefers-reduced-motion`
- **Real business content** — Power Play specials, leagues & tournaments, the
  grill & bar, pro shop with cue/tip repair, party room, live hours table with
  today highlighted, embedded map

## Structure

```
index.html      — single-page site
css/styles.css  — mobile-first stylesheet
js/main.js      — nav, animations, reservation logic (no dependencies)
```

No build step — open `index.html` in a browser or serve statically.
