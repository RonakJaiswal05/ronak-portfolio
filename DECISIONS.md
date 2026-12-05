# Decisions

Choices made autonomously while building, with the reason for each.

1. **Content source.** Filled `portfolio.ts` from the résumé the user attached instead of placeholders. Dates kept exactly as written in the résumé.
2. **Eight planets.** The résumé lists 18 projects. The eight with live links or the strongest stories became planets; the rest are `sideProjects`, shown in the classic view and the Projects index panel. Too many planets would make the system crowded and the tour long.
3. **Planet looks reflect the brand.** Furniturewalla = warm sandstone rock (wood and brass); Shringaar = silver ice world with a ring (jewellery); Preeti Nijhawan = pink banded gas giant (prints); NoCapCare = teal crystal (bento facets); INVIYA = blue banded giant (fibre); Roti Bank = ocean world with land (life); BDK = lava with gold cracks (forged since 1939); Oretto = pale, quiet ice with a thin ring (quiet luxury).
4. **No GitHub link invented.** Client work has no public repos and the user's GitHub handle is unknown; a guessed URL could point at a stranger. `githubUrl` is optional and the UI hides the button when absent.
5. **Phone hidden by default.** It's in the content (`showPhone: false`) but not rendered, to keep it off a public page unless the owner opts in. The résumé page itself still contains it.
6. **Résumé link.** The provided résumé is HTML with a print-to-PDF button; it's served at `/resume.html` rather than a PDF.
7. **Bundler.** Next 16 builds with Turbopack by default (the scaffold flag was ignored). Shaders are plain template strings in TS, so no loader is needed and either bundler works.
8. **Engage before loading.** The intro is server-rendered and shows instantly; the 3D chunk is fetched on intent (hover/focus/touch on Engage) and only built after the click, with real progress, then the warp starts on its own. Visitors choose 3D or classic before their device spends anything on WebGL, Engage doubles as the gesture that unlocks audio, and the first paint stays light (Lighthouse mobile went 37 → 90).
9. **Pre-paint mode script is a plain inline `<script>` in `<head>`.** `next/script` `beforeInteractive` in the App Router defers the code until the runtime loads, which painted the wrong view first. This follows Next 16's "preventing flash before hydration" guide; React logs a dev-only warning about it, which is expected.
10. **Shaders compile against an offscreen target.** Program variants depend on the render target (linear output, no tone mapping offscreen). The composer and the nebula bake draw offscreen, so `compileAsync` runs with a matching target bound and the render loop is held until it resolves. This moved ~6 s of synchronous shader linking off the main thread on Windows/ANGLE.
11. **Noise loops use an opaque bound (`uLoopGuard`).** Keeps drivers from unrolling simplex octaves. Measured effect on ANGLE compile time was small, but it's harmless and helps other drivers; kept.
12. **Software WebGL → classic.** Without a GPU (SwiftShader/llvmpipe) the scene would rasterise on the CPU. Detected once the context exists (a pre-paint probe cost ~190 ms for everyone), and not persisted.
13. **Render loop pauses behind opaque overlays** (the ready moment) and when the tab is hidden.
14. **`world.ts` has no runtime three.js import.** The store imports it, so a `Vector3` import pulled ~400 KB of three into the first load.
