# Progress

Resume from here in a fresh session: read this file, then DECISIONS.md, then `src/content/portfolio.ts`.

## Status

| Phase                                                   | State |
| ------------------------------------------------------- | ----- |
| 1. Scaffold, lint/format, content file, README skeleton | done  |
| 2. Universe                                             | next  |
| 3. Flight & navigation                                  | —     |
| 4. Panels, classic view, SEO                            | —     |
| 5. Wow layer                                            | —     |
| 6. Performance & polish                                 | —     |

## Phase 1 — done

- Next.js 16.5 (App Router, webpack), TypeScript strict, Tailwind v4, ESLint (next config), Prettier with the Tailwind plugin.
- Deps: three 0.187, @react-three/fiber 9, drei 10, @react-three/postprocessing 3, gsap 3, zustand 5.
- `src/content/types.ts` + `src/content/portfolio.ts` filled from the résumé (Downloads/ronak_jaiswal_resume.html).
- Résumé copied to `public/resume.html` (it has its own "Save as PDF" button).
- Scripts: `typecheck`, `lint`, `format`, `check`.

## Known gaps / TODO for Ronak

- GitHub profile URL unknown: add it to `profile.links` in portfolio.ts.
- `profile.siteUrl` is a placeholder until the real domain exists.
- No real project screenshots yet; panels use generated placeholders.
