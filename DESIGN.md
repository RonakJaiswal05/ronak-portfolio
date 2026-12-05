---
name: Orbit
description: A portfolio you pilot, lit by a real star and read through engraved cockpit glass.
colors:
  void: "#05060b"
  ink: "#0b0c14"
  nebula-ultramarine: "#141a4a"
  nebula-violet: "#3a1d5c"
  bone: "#efe6d6"
  solar-amber: "#ffb35c"
  solar-amber-hover: "#ffc47e"
  flare: "#ff6a2a"
typography:
  display:
    fontFamily: "Unbounded, Arial Narrow, sans-serif"
    fontSize: "clamp(2.75rem, 8vw, 6rem)"
    fontWeight: 600
    lineHeight: 0.92
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Unbounded, Arial Narrow, sans-serif"
    fontSize: "clamp(1.75rem, 3.6vw, 2.75rem)"
    fontWeight: 600
    lineHeight: 1.02
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Unbounded, Arial Narrow, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  wordmark:
    fontFamily: "Unbounded, Arial Narrow, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    letterSpacing: "0.08em"
  body:
    fontFamily: "Onest, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.625
    fontFeature: "\"ss01\", \"cv11\""
  body-lead:
    fontFamily: "Onest, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.375
  label:
    fontFamily: "Onest, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
  data:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    letterSpacing: "0.025em"
    fontFeature: "\"tnum\", \"zero\""
  readout:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "11px"
    fontWeight: 400
    fontFeature: "\"tnum\", \"zero\""
rounded:
  none: "0px"
  full: "9999px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "20px"
  lg: "32px"
  section: "80px"
  container: "72rem"
components:
  button-primary:
    backgroundColor: "{colors.solar-amber}"
    textColor: "{colors.void}"
    rounded: "{rounded.none}"
    padding: "0 16px"
    height: "44px"
    typography: "{typography.label}"
  button-primary-hover:
    backgroundColor: "{colors.solar-amber-hover}"
    textColor: "{colors.void}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.bone}"
    rounded: "{rounded.none}"
    padding: "0 16px"
    height: "44px"
    typography: "{typography.label}"
  button-flight:
    backgroundColor: "{colors.solar-amber}"
    textColor: "{colors.void}"
    rounded: "{rounded.full}"
    padding: "0 24px"
    height: "48px"
    typography: "{typography.label}"
  button-flight-hover:
    backgroundColor: "{colors.solar-amber-hover}"
    textColor: "{colors.void}"
  badge:
    textColor: "{colors.bone}"
    rounded: "{rounded.none}"
    padding: "4px 8px"
    typography: "{typography.data}"
  input:
    textColor: "{colors.bone}"
    rounded: "{rounded.none}"
    padding: "10px 12px"
    typography: "{typography.body}"
---

# Design System: Orbit

## Overview

**Creative North Star: "The 70mm Cockpit"**

Orbit is shot like a frame from a space film and operated like a ship's instrument panel. The light source is a real star, so the whole world is warm: bone-white ink and solar amber against a near-black void and deep ultramarine nebula. It deliberately avoids the near-black-plus-cyan-glow sci-fi default; there is no cyan anywhere in the interface layer.

Every piece of UI is an instrument laid over a live scene: smoked glass with a hairline edge and cut corner brackets, square-cornered, never a rounded card. Type does three distinct jobs: a wide, heavy display face for the name and section titles, a quiet humanist sans for reading and controls, and a monospace reserved for measured things (velocity, coordinates, dates, counts). Motion is exponential and continuous: things resolve from blur, decelerate hard, and never snap.

The same system carries two surfaces. The 3D view is the cockpit (fixed HUD, screen-edge brackets, docked dossier panel). The classic view is the same ink, type and primitives laid out as a flat, fast reading page on the void, with hairline dividers in place of glass.

**Key Characteristics:**
- Warm star-lit palette on void: bone ink at stepped opacities, one amber signal.
- Square corners everywhere; the only round forms are status dots and the in-flight call to action.
- Smoked glass plus corner brackets is the container; plain hairlines on the flat classic page.
- Mono type only for measured data, always tabular with slashed zero.
- Exponential ease-out, blur-to-sharp entrances, 200ms state transitions.

## Colors

A star-lit dark palette: one warm ink, one warm signal, cold depth only in the background.

### Primary
- **Solar Amber** (`solar-amber`): the single signal. Primary actions (Engage, Start autopilot tour, See the work, Next stop, Send), the active/current marker (present role dot, VEL bar, load progress), the highlight dash before project bullets, the focus ring, caret and selection tint. Hover lifts it to **Pale Amber** (`solar-amber-hover`).

### Secondary
- **Flare** (`flare`): the hot edge of the sun. Lives in the scene, the favicon and the intro's sun glow gradient; never on an interactive control.

### Tertiary
- **Nebula Ultramarine** (`nebula-ultramarine`) and **Nebula Violet** (`nebula-violet`): the cold depth. Background gradients only (intro lower-left nebula, the classic contact section's closing wash at 35%). Never text, never borders.

### Neutral
- **Void** (`void`): page and scene background, text on amber, theme color.
- **Instrument Ink** (`ink`): the opaque surface under glass-like elements on the flat page (stat tiles, plate chrome, tooltips, input fill). The build carries four near-duplicates of this value; new work uses `ink`.
- **Bone** (`bone`): all text and hairlines, expressed as opacity steps rather than new greys: 100% headings and values, 85% body, 75–70% secondary prose, 60% meta and labels, 55–50% tertiary notes; borders at 10–15% (hairline 14%), 25% for ghost-button edges, 55% for brackets.

### Named Rules
**The One Signal Rule.** Amber marks exactly one thing per view: the primary action, the active target, or measured progress. Two amber buttons never sit side by side; the second action is a ghost.

**The Warm Light Rule.** Interface color comes from the star (bone, amber, flare). Cold hues stay in the background as depth, or in the small identity dots that color-code planets and skill groups; no cyan, no blue text, no blue glow on controls.

**The Opacity Ink Rule.** Hierarchy in text and lines is bone at a lower opacity, not a new grey.

## Typography

**Display Font:** Unbounded (with Arial Narrow, sans-serif)
**Body Font:** Onest (with system-ui, sans-serif), stylistic sets ss01 and cv11 on
**Label/Mono Font:** JetBrains Mono (with ui-monospace, monospace)

**Character:** A wide, engineered display face set tight and heavy for the name and titles, against a calm, slightly geometric sans for everything read or pressed. The mono is the instrument readout, not decoration.

### Hierarchy
- **Display** (600, clamp(2.75rem, 8vw, 6rem), 0.92, uppercase): the name only: classic hero h1 and the 3D title card (clamp(2.6rem, 7.4vw, 6rem)). One word per line, letter-by-letter reveal in 3D.
- **Headline** (600, clamp(1.75rem, 3.6vw, 2.75rem), 1.02): classic section titles, sentence case, max 60ch with an optional 70%-bone intro line.
- **Title** (600, 1.5rem rising to 1.875rem at sm, 1.1): panel and content-block headings (project name, Skills, Contact). About uses one step larger (1.875rem to 2.25rem).
- **Wordmark** (600, 0.875rem to 1rem, 0.08em tracking, uppercase): the name in the HUD and classic header, and at 1.25–1.5rem in the intro standby.
- **Body** (400, 15px, 1.625): panel and section prose, max 65ch. Lead lines step up to 1.125–1.25rem, balanced.
- **Label** (500, 0.875rem): buttons, list item names, subsection labels (`More work`, `Education`).
- **Data** (400 mono, 0.75rem, 0.025em, tabular): dates, domains, kinds, badges, load percentage. HUD readouts drop to 11px; stat values rise to 1.25rem.

### Named Rules
**The Measured Mono Rule.** JetBrains Mono appears only on things that are measured or literal: numbers, dates, coordinates, domains, key caps, tech names. Never on prose, never as a heading decoration.

**The Tabular Rule.** Every mono number uses tabular, slashed-zero figures so readouts don't jitter as they tick.

## Layout

The 3D view is a fixed film frame: screen-edge brackets inset 12px (16px at sm), wordmark top-left and glass controls top-right, readouts bottom-left, radar bottom-right, the single call to action bottom-center (lifted to 168px above the bottom on phones to clear the joystick). The landed body is framed in the left two-thirds while the dossier panel docks right at `min(520px, max(400px, 44vw))`, top 80px, bottom and right 20px. Below 640px the panel becomes a bottom sheet inset 8px, max 64dvh.

The classic view is a single column of full-width bands divided by bone/10 hairlines, content in a 72rem container with 20px gutters (32px at sm). Bands are 80px tall in padding (96px for the contact close). The hero is a 1.15fr/1fr split at lg (name and actions left, orbit diagram right). Projects alternate plate-left/plate-right in a two-column grid with 56px gap at lg and 80px between projects. About, Skills, Experience and Contact use a 1fr/1.6fr title-and-content split at lg. Inner rhythm is 12px between related controls, 20–24px between blocks.

## Elevation & Depth

Depth comes from the scene, not from stacked cards. Interface surfaces are smoked glass: a dark vertical gradient at 72–62% opacity, 22px backdrop blur with 1.25 saturation, a 1px bone hairline, an inset 1px top highlight, and one deep, soft drop shadow that separates the glass from moving stars. On the flat classic page there is no glass and no shadow; separation is a hairline border or a 1px gap between ink tiles. The only colored shadow is the amber under-glow on the round in-flight call to action.

### Shadow Vocabulary
- **Glass lift** (`0 24px 60px -20px rgb(0 0 0 / 0.7), inset 0 1px 0 rgb(239 230 214 / 0.06)`): every glass instrument in 3D.
- **Amber under-glow** (`0 10px 40px -10px rgb(255 179 92 / 0.6)`, 0.7 on Engage): the round flight button only.

### Named Rules
**The Functional Blur Rule.** Blur exists to keep text legible over a moving scene. Glass is used only over the live 3D scene; the flat classic page never gets glass.

## Shapes

Corners are square. Containers, buttons, inputs, badges, key caps and tooltips all have 0 radius. Instead of rounding, glass instruments carry corner brackets: four 12px L-shaped ticks drawn 1px outside the box at bone/55 (bone/28 for the screen-edge frame). Circles are reserved for status dots (planet and skill color dots, timeline nodes, the plate's window dots) and for the pill-shaped in-flight call to action. Hairlines are always 1px.

### Named Rules
**The Bracket, Not Radius Rule.** An instrument is marked by cut corner brackets, never by rounded corners.

**The Flight Pill Rule.** Round is reserved for the one amber action floating over the scene (Engage, Start autopilot tour). Every other button, including amber ones on the page or in the panel, is square.

## Components

### Buttons
Tactile and decisive: square, 44px minimum, a 200ms color change and a 0.98 press.
- **Shape:** square (0px); flight variant fully round.
- **Primary:** solar amber fill, void text, 500 weight 14px, 16–20px horizontal padding, 44px min height; hover to pale amber.
- **Ghost:** transparent with a bone/25 border and bone text; hover strengthens the border to bone/60 and adds a bone/6% fill. External links append an arrow that nudges up-right on hover plus a screen-reader "(opens in a new tab)".
- **Flight (3D only):** round amber pill, 48px tall, 24–28px padding, amber under-glow; one per screen.
- **HUD control:** glass, 40px tall, 12px padding, 12px bone/85 text with an icon; hover lifts the hairline to bone/40. Toggles expose pressed state.
- **Focus:** a 1.5px amber outline offset 3px, everywhere.

### Chips (Badges)
- **Style:** square, bone/15 border, bone/4% fill, bone/80 mono 12px, 4px by 8px. An optional tint recolors the border (40% mix) and adds a 6px color dot; used for tech lists and skills.

### Cards / Containers
- **Glass panel (3D):** glass plus brackets, sticky ink/80 header bar with the caption at left and a "Leave orbit / Close" control with an Esc key cap, content padded 24px by 20–28px, sticky tour footer with End tour and the amber Next stop. Resolves from blur with a 6px slide over 700ms, delayed 900ms after a landing so the camera arrives first.
- **Notice:** square, bone/15 border, bone/3% fill, 16px by 12px, 14px bone/80 text.
- **Stat tiles:** a three-column grid of ink tiles separated by 1px bone/12 gaps; 12px label above a 1.25rem mono value.

### Inputs / Fields
- **Style:** square, 1px bone/18 border on ink at 70%, 15px bone text, 10px by 12px padding, bone/40 placeholder, amber caret; label above in 14px bone/80.
- **Focus:** border turns amber; hover border bone/35.
- **Error:** a 14px alert line under the form (see the not-canonized note on its color).

### Navigation
- **Classic header:** wordmark left, 14px bone/70 section links (bone on hover) from md up, ghost Launch 3D button right. A skip link appears as an amber block on focus.
- **HUD:** glass icon buttons top-right (Projects, Sound, Classic view).
- **Radar:** a glass-and-bracket square (132px, 176px at sm) on a canvas sweep, with round hit targets per body and a mono ink tooltip.

### Project Plate (signature)
A stand-in for a screenshot that admits it is one: a square-framed browser chrome bar (three bone/20 dots, mono domain) over a 16:9 field tinted with the project's own planet palette in two radial gradients, a faint 28px bone grid, and the project name in Unbounded with a mono "Screenshot coming soon" note.

### Achievement Toast
Glass plus brackets, top-center at 80px, max 360px, amber trophy icon, 14px title over 12px bone/70 body; enters with a 600ms blur-and-drop, dismisses after 5.2s, announced politely.

## Do's and Don'ts

### Do:
- **Do** use bone at stepped opacities (100 / 85 / 70 / 60 / 55) for every level of text and every hairline.
- **Do** frame every 3D instrument as glass plus corner brackets with 0 radius.
- **Do** keep one amber signal per view and make every second action a ghost.
- **Do** set measured values in JetBrains Mono with tabular, slashed-zero figures.
- **Do** move with `ease-out-expo` (cubic-bezier(0.16, 1, 0.3, 1)): 200ms for state, 500–900ms for blur-to-sharp entrances; collapse to near-instant under reduced motion.
- **Do** keep tap targets at least 40px (44px for page buttons).

### Don't:
- **Don't** introduce cyan, neon blue or any cold hue on text, borders or controls; per-planet and per-skill-group identity colors live only in 6–12px dots.
- **Don't** round containers or page buttons; the pill is for the single in-flight action only.
- **Don't** use glass or backdrop blur on the flat classic page.
- **Don't** set prose, headings or decorative labels in mono.
- **Don't** add drop shadows to flat-page elements; separate with hairlines.
- **Don't** let anything snap: no linear or default ease on entrances.
