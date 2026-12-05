# Orbit: Ronak Jaiswal's portfolio as an explorable solar system

> Fly a small ship through a procedural solar system. The sun is _About me_, every planet is a project,
> the asteroid belt holds my skills, a comet carries my experience and a space station takes messages.
> A fast, accessible **classic view** shows the same content as a normal page.

![Orbit flythrough](docs/orbit.gif)

<!-- TODO: record a short GIF of the warp-in and a landing, save it as docs/orbit.gif. -->

## Features

- **A real 3D system, all procedural.** Every surface, the sun, the nebula and the starfield are GLSL; no models,
  textures or audio files are downloaded.
- **Six planet types** (rocky, gas giant, ice, lava, ocean, crystal) with atmospheres, cloud shells, ringed
  worlds with ring shadows, and moons. Each project's planet reflects its brand.
- **Flight.** Inertial ship with banking and an engine trail. Keyboard + mouse on desktop, a thumbstick on touch screens.
- **Land anywhere.** Fly close and press <kbd>E</kbd> (or tap) for a GSAP camera fly-in and a glass panel with the content.
- **Radar + autopilot.** Click any blip to fly there. <kbd>T</kbd> starts a guided tour of the whole system.
- **Cinematic intro.** Engage → real loading progress → hyperspace warp → title card.
- **Synthesised soundtrack.** Web Audio ambience, engine and UI cues; mute is remembered.
- **Easter eggs.** Achievements, a hidden ninth world, and a certain code that makes the ship do a barrel roll.
- **Classic view.** Server-rendered, responsive, keyboard and screen-reader friendly. Chosen automatically for
  crawlers, reduced-motion users and low-power devices, and one click away for everyone else.

### Controls

| Action         | Desktop                          | Touch                     |
| -------------- | -------------------------------- | ------------------------- |
| Thrust / turn  | <kbd>W A S D</kbd> or arrow keys | Thumbstick (bottom left)  |
| Steer / look   | Drag with the mouse              | Drag anywhere             |
| Up / down      | <kbd>R</kbd> / <kbd>F</kbd>      | —                         |
| Boost          | <kbd>Shift</kbd>                 | Push the stick to the rim |
| Land           | <kbd>E</kbd>                     | Tap the prompt            |
| Leave / close  | <kbd>Esc</kbd>                   | "Leave orbit"             |
| Autopilot tour | <kbd>T</kbd>                     | "Start autopilot tour"    |
| Mute           | <kbd>M</kbd>                     | Sound button              |

## Quick start

```bash
npm install
npm run dev        # http://localhost:3000
npm run check      # typecheck + lint + production build
```

URL overrides: `?view=classic` or `?view=3d` forces a view (useful for testing).

## Editing content

**Everything lives in [`src/content/portfolio.ts`](src/content/portfolio.ts).** Types are in
[`src/content/types.ts`](src/content/types.ts).

- **Add a project** → push an object onto `projects`. A planet appears in orbit, on the radar, in the tour and in
  the classic view. No other file changes.
- **Choose its look** with the optional `planet` field:

  ```ts
  planet: {
    surface: "ice",                                 // rocky | gas | ice | lava | ocean | crystal
    palette: ["#e9eef2", "#9fb6c4", "#4f6d80"],     // light, mid, dark
    atmosphere: "#bfe3ff",
    radius: 4.2,                                    // optional
    rings: { color: "#d9cbb4", tilt: 0.4 },         // optional
    moons: 1,                                       // optional
  }
  ```

  Leave `planet` out and a look is generated from the slug.

- **Skills** → `skillGroups`; each skill becomes a labelled asteroid in the belt.
- **Experience** → `experience`; it rides on the comet.
- **Side projects** → `sideProjects`; listed in the Projects index and the classic view.
- **Contact** → `profile.email` and `profile.links`. The contact form opens the visitor's mail app
  (a `mailto:` fallback), so there's no backend to run.

Still to fill in: your GitHub URL in `profile.links`, the real domain in `profile.siteUrl`, and project screenshots
(panels show a generated placeholder until then).

## How it's built

| Concern   | Choice                                                               |
| --------- | -------------------------------------------------------------------- |
| Framework | Next.js 16 (App Router, Turbopack), TypeScript strict                |
| 3D        | React Three Fiber, drei, @react-three/postprocessing                 |
| Motion    | GSAP for camera choreography; CSS for UI                             |
| State     | Zustand for UI state; a mutable `runtime` object for per-frame state |
| Styling   | Tailwind CSS v4                                                      |

```
src/
  content/      portfolio.ts (the only file to edit) + types
  lib/          world layout, store, runtime state, director, audio, input, mode gate
  scene/        R3F components; shaders/ holds all GLSL
  ui/           intro, HUD, radar, panel, toasts, joystick, shortcuts
  components/   content sections shared by the panels and the classic view
```

### Why two kinds of state

React re-renders are too slow for 60 fps flight, so ship position, velocity, input and camera live in a plain mutable
object (`src/lib/runtime.ts`) that `useFrame` reads and writes. Anything the UI shows (landed body, tour, achievements,
mute) lives in a Zustand store. GSAP tweens numbers on `runtime` (landing progress, warp) and the camera rig blends them.

### How the shaders work

All GLSL lives in `src/scene/shaders/`, with comments on the maths.

- **Noise** (`noise.ts`): 3D simplex noise, fractal Brownian motion (several octaves summed), ridged noise for cracks
  and Voronoi cells for craters and crystal facets.
- **Planets** (`planet.ts`): one fragment shader per surface type, compiled from shared parts. Lighting happens in
  object space, so the surface pattern stays fixed while the planet rotates. Normals are perturbed by finite
  differences of a height function. Ringed planets cast a ray-sphere shadow on their rings, and the atmosphere is a
  back-face shell with a Fresnel limb.
- **Sun** (`space.ts`): domain-warped fbm for plasma currents, Voronoi granulation, plus a billboard corona.
- **Nebula**: too expensive for every frame, so it's rendered once into a cube map and used as the scene background.
- **Stars**: two layers of points with blackbody tints and twinkle. The far layer follows the camera; the near layer
  gives parallax. During the warp the points stretch into streaks.
- **Post**: bloom → ACES tone mapping → slight chromatic aberration → film grain → vignette.

### Performance

- The intro is server-rendered; the 3D bundle is fetched on intent and built only after **Engage**.
- Shaders compile in parallel (`KHR_parallel_shader_compile`), against an offscreen target so the variants that are
  actually drawn are the ones compiled. The render loop waits until they're ready.
- The asteroid belt is one instanced draw call. Planets use shared LOD geometry. DPR adapts to frame rate.
- Rendering pauses when the tab is hidden, while the classic view is open and behind opaque overlays.
- Small screens, low memory and software WebGL get a lighter scene or the classic view.

Lighthouse on a production build: **90+ in every category** on mobile, **100** across the board on desktop.

## Deploying to Vercel

1. Push this folder to a GitHub repository.
2. On [vercel.com](https://vercel.com), choose **Add New → Project** and import the repository. The defaults are
   right: framework Next.js, build command `next build`, output handled automatically.
3. Deploy. Every push to the default branch redeploys.
4. Set `profile.siteUrl` in `portfolio.ts` to the final domain (used for canonical URLs, Open Graph and the sitemap)
   and push again.

No environment variables are needed.

## Scripts

| Script           | What it does               |
| ---------------- | -------------------------- |
| `npm run dev`    | Dev server on port 3000    |
| `npm run build`  | Production build           |
| `npm run start`  | Serve the production build |
| `npm run check`  | Typecheck, lint, build     |
| `npm run format` | Prettier                   |

See [DECISIONS.md](DECISIONS.md) for why things are the way they are and [PROGRESS.md](PROGRESS.md) for status.
