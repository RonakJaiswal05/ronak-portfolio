# Progress

Resume from here in a fresh session: read this file, then DECISIONS.md, then `src/content/portfolio.ts`.

## Status

| Phase                                                   | State |
| ------------------------------------------------------- | ----- |
| 1. Scaffold, lint/format, content file, README skeleton | done  |
| 2. Universe                                             | done  |
| 3. Flight & navigation                                  | done  |
| 4. Panels, classic view, SEO                            | done  |
| 5. Wow layer                                            | done  |
| 6. Performance & polish                                 | next  |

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

## Known gaps / TODO for Ronak

- GitHub profile URL unknown: add it to `profile.links` in portfolio.ts.
- `profile.siteUrl` is a placeholder until the real domain exists.
- No real project screenshots yet; panels use generated placeholders.
