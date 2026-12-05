---
version: 1
slug: "src-app-page-tsx"
primary_target: "src/app/page.tsx"
related_targets: []
---

Scope: `/` in both modes. 3D mode is Experience; classic view is Read with a Persuade close (contact).
Audience: recruiters in a hurry, D2C brand founders, developers. Job: understand Ronak's work, open live stores, get in touch.
Constraints: procedural-only visuals, 60fps mid-range, classic view must stand alone for SEO and accessibility.

## Direction contract

THESIS: A portfolio you pilot, shot like a 70mm space film, not a neon tech demo. It refuses the default "near-black + cyan glow" sci-fi: light comes from a real star, so the world is warm-lit amber and bone against deep ultramarine, and every instrument reads like engraved cockpit glass.

OWN-WORLD: Void #05060b, nebula ultramarine #141a4a to violet #3a1d5c, sun gold #ffb347 to flare #ff6a2a. Instrument ink is warm bone #efe6d6 at 92/64/38% opacity; one signal accent, solar amber #ffb35c, for the active target and primary action only. Panels are smoked glass (rgba(10,10,18,.55), 24px blur, 1px bone hairline at 14%) with cut corner brackets, not rounded cards. Type: Unbounded (wide display, name and section titles), Onest (body/UI), JetBrains Mono for measured data only (speed, coordinates, dates).

STORY: The visitor warps in, sees Ronak's name hang over a living system, is told in one line what he builds, then either steers or hits Autopilot. Each landing frames one body in the left two-thirds while its dossier slides in on the right. They leave knowing the stores are real (live links) and how to reach him.

FIRST VIEWPORT: Full-bleed scene. Sun upper-right third with bloom, ship centered low, one planet crossing near-left. Name in Unbounded across upper-left at ~7vw, role line beneath. HUD corner brackets frame the screen; speed/coords bottom-left in mono; radar bottom-right; "Start autopilot tour" amber pill bottom-center is the primary action; "Classic view" top-right.

FORM: Cockpit-HUD film frame over a live WebGL scene; signature interaction is the landing: GSAP camera arc (expo.inOut, ~2s) that parks the target in the left two-thirds while the panel resolves from blur. Motion grammar: exponential ease-out, nothing snaps. seed: none (pinned) — "Every scene should look like a frame from a sci-fi film", "Glassmorphism overlay panels", "A HUD styled like a ship's cockpit".

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
