# Decisions

Choices made autonomously while building, with the reason for each.

1. **Content source.** Filled `portfolio.ts` from the résumé the user attached instead of placeholders. Dates kept exactly as written in the résumé.
2. **Eight planets.** The résumé lists 18 projects. The eight with live links or the strongest stories became planets; the rest are `sideProjects`, shown in the classic view and the Projects index panel. Too many planets would make the system crowded and the tour long.
3. **Planet looks reflect the brand.** Furniturewalla = warm sandstone rock (wood and brass); Shringaar = silver ice world with a ring (jewellery); Preeti Nijhawan = pink banded gas giant (prints); NoCapCare = teal crystal (bento facets); INVIYA = blue banded giant (fibre); Roti Bank = ocean world with land (life); BDK = lava with gold cracks (forged since 1939); Oretto = pale, quiet ice with a thin ring (quiet luxury).
4. **No GitHub link invented.** Client work has no public repos and the user's GitHub handle is unknown; a guessed URL could point at a stranger. `githubUrl` is optional and the UI hides the button when absent.
5. **Phone hidden by default.** It's in the content (`showPhone: false`) but not rendered, to keep it off a public page unless the owner opts in. The résumé page itself still contains it.
6. **Résumé link.** The provided résumé is HTML with a print-to-PDF button; it's served at `/resume.html` rather than a PDF.
7. **Bundler.** Next 16 builds with Turbopack by default (the scaffold flag was ignored). Shaders are plain template strings in TS, so no loader is needed and either bundler works.
