# Progress

Resume from here in a fresh session: read this file, then DECISIONS.md, then `src/content/portfolio.ts`.

## Status

| Phase                                                   | State   |
| ------------------------------------------------------- | ------- |
| 1. Scaffold, lint/format, content file, README skeleton | done    |
| 2. Universe                                             | done    |
| 3. Flight & navigation                                  | done    |
| 4. Panels, classic view, SEO                            | done    |
| 5. Wow layer                                            | done    |
| 6. Performance & polish                                 | done    |
| Post-roadmap polish                                     | ongoing |

## Map of the code

- `src/content/` — the only file to edit for content is `portfolio.ts`; types in `types.ts`.
- `src/lib/world.ts` — layout of the system (orbits, bodies, tour order, `bodyPosition`).
- `src/lib/runtime.ts` — per-frame mutable state (ship, input, landing, warp). Never in React state.
- `src/lib/store.ts` — zustand UI state (phase, landed body, tour, achievements, mute).
- `src/lib/director.ts` — GSAP landing/leaving tweens + tour sequencing, subscribed to the store.
- `src/lib/audio.ts` — Web Audio synth (pad, wind, engine, UI cues). No audio files.
- `src/lib/mode.ts` — pre-paint script choosing 3D vs classic.
- `src/scene/` — R3F components; `shaders/` holds all GLSL with comments.
- `src/ui/` — overlay UI (intro, HUD, radar, panel, toasts, joystick, shortcuts).
- `src/components/` — shared content sections + the classic view.

## Phase 2 — done

Procedural sun (plasma + corona billboard), two-layer twinkling starfield, nebula baked once into a cube map,
six planet surface shaders (rocky, gas, ice, lava, ocean, crystal) with atmosphere, clouds, rings with shadows
and moons, instanced asteroid belt with labelled skill rocks, comet with GPU tail, primitive-built space station.
Post: bloom → ACES → chromatic aberration → grain → vignette.

## Phase 3 — done

Inertial ship with banking and an interpolated engine trail; keyboard, mouse-drag and touch joystick input;
chase camera; proximity prompt (E / tap to land); canvas radar with click-to-autopilot; autopilot tour (T).

## Phase 4 — done

Glass panels per body type (dock on desktop, bottom sheet on mobile) with focus management; Projects index;
server-rendered classic view (always in the HTML, so SEO and no-JS work); auto classic for bots, reduced motion
and low-power devices; JSON-LD, OG image, sitemap, robots.

## Phase 5 — done (verified in browser)

- Intro: real loading milestones (fonts → mount → shader compile → first frames), Engage → warp jump → title card.
- Audio: synthesised ambience + engine + UI cues, mute remembered in localStorage (M key / HUD button).
- HUD: brackets, speed / position / target readouts, autopilot status.
- Achievements: first landing, speed demon, comet chaser, cartographer (all planets), secret found, tour complete, Konami.
- Visiting every planet reveals a hidden ninth world ("Kepler-800") at the edge of the system.
- Konami code → barrel roll.
- Landings verified on sun, planets, belt, comet, station and secret planet.

## Phase 6 — done

- Lighthouse (production build, `npx lighthouse@12`): mobile 90 / 100 / 100 / 100 (perf / a11y / best practices / SEO),
  classic view mobile 91 / 100 / 100 / 100, desktop 100 across.
- Engage-to-load intro: server-rendered standby screen (CSS starfield + system map), 3D chunk fetched on intent and
  built after Engage, automatic warp. Mode script inlined in `<head>` so the right view paints first.
- Shader programs compile in parallel against an offscreen target (see DECISIONS 10); render loop held until ready,
  paused behind opaque overlays and when hidden. Software WebGL falls back to classic.
- three.js kept out of the first load (`world.ts` type-only import).
- Mobile: portrait chase camera (pulled back, wider FOV), joystick only while flying, poster-style intro, title card fits.
- a11y: 12 px minimum text, contrast and heading-order fixes; Radar guards zero size.
- Full README (features, controls, editing content, shaders, performance, Vercel deploy).
- Checks: `npm run typecheck`, `npm run lint`, `npm run build` all clean.

## Post-roadmap additions

- Flight log persisted in localStorage (visited bodies, achievements, the hidden world stays unlocked).
- Boost camera shake (sine tremor, respects reduced motion).

## Testing notes

- `window.__orbit` (dev only) exposes `{ runtime, BODIES, bodyPosition, store }` for driving the scene from devtools,
  e.g. `__orbit.store.getState().land("comet")`.
- Headless Chrome under Playwright sets `navigator.webdriver`, which the mode gate treats as a bot (classic view).
  Launch with `--disable-blink-features=AutomationControlled` and a normal UA to test 3D.

## Known gaps / TODO for Ronak

- GitHub profile URL unknown: add it to `profile.links` in portfolio.ts.
- Live at https://ronak-portfolio-3d-olive.vercel.app (Vercel, auto-deploys from `main`). Update `profile.siteUrl` if a custom domain is added.
- No real project screenshots yet; panels use generated placeholders.
