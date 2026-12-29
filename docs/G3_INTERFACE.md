# G3 — Scientific-editorial interface

Implementation status: static development preview. Scope remains the five draft outlines and the 135-slot registry; no lesson or lab is published. This is not a Pages deployment or v0.1.

## Architecture

Astro static site, TypeScript, MDX integration ready, KaTeX with MathML, native HTML disclosures and links, limited browser-side JavaScript for lookup, theme and last-viewed outline. Self-hosted Source Serif 4, Inter and IBM Plex Mono with bundled font and KaTeX licence texts. Node package versions pinned with npm lockfile. No account, external font requests or networked learner progress.

Routes: home, curriculum, knowledge atlas, references, five generated outline reader routes. Remaining 130 slots appear on the curriculum only; no fabricated lesson pages. Atlas shows 24 draft concepts, all 31 relationships with reason, limits and sources, and links between concepts and their lesson owners. No user-private materials or links.

## Design

Scientific editorial palette from Master Specification v1.1. Graphite paper and teal accent; cobalt links/focus token, copper graphic accent and separate accessible notice text. Dark theme uses obsidian, slate and silver; preference defaults from system and can be changed through keyboard-accessible toggle. Original SVG diagram illustrates the learning theme; no copied platform designs. Sticky primary navigation, desktop lesson sidebar and local outline, collapsible mobile sidebar, native disclosures, responsive article layout, visible keyboard focus, skip link, reduced-motion CSS.

## Local verification

Run:
```sh
npm ci
npm run build
npm run test:contrast
npx playwright install chromium
npm run test:browser
```

Local build: nine static pages; 30/30 contrast checks and 18/18 browser tests passed on final rerun. Contrast script checks 30 selected text/control/focus colour pairs across themes (WCAG AA minimum 4.5:1 for normal text and 3:1 for control boundaries). Browser suite covers navigation and local return link, 135-slot list/search, no fake lesson links, atlas search/disclosures, persistent theme, keyboard skip, KaTeX MathML, automated axe-core checks on five representative routes in both themes, and horizontal overflow at 375/768/1440 px. Browser run uses Chromium; local environment's default browser executable was missing, so an alternate Chromium 141 executable was used via CHROMIUM_PATH. Desktop and mobile home and desktop reader screenshots inspected. Automated testing is not a full WCAG certification, cross-browser test or screen-reader assessment. No scientific correctness claim.

CI workflow builds and runs contrast and browser checks; hosted execution is separate from local evidence. No automatic deployment until the appropriate deployment gate. G4 next: complete the first actual lesson; retain the review status distinction.
