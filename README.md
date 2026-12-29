# Episteme Commons

**Understand. Connect. Question.**

An open learning platform for mathematics, science, engineering and scientific reasoning from first principles.

## Learning approach

Explore meaning, mechanisms, mathematical relationships, evidence, assumptions and applications. Develop independent problem-solving through visual explanations, interactive experiments and progressive exercises.

## v0.1.0 learning pilot (preview)

Five foundational lessons are authored, with 15 measurable outcomes, 15 exercises, 25 recall cards, an interactive dimensional-consistency laboratory and a browser-local study desk. The frozen curriculum contains 135 slots; the other 130 remain planned, not complete. The study record is self-assessed, stored locally, and not synchronized.

The intended Pages address is https://episteme-commons.github.io/; deployment requires successful checks and GitHub Actions as the Pages publishing source. Content is source-checked AI-assisted preview material, not independently reviewed or scientifically accepted. See [G6 review](docs/G6_PILOT_REVIEW.md) and prior [G4](docs/G4_F00-01_REVIEW.md), [G5](docs/G5_F00-03_REVIEW.md) records.

## Run locally

Use Node 22, then `npm ci` and `npm run dev`. Use `npm run build` for the static output. CI checks the atlas and lesson contract, dimensional model, local study-state behaviour, contrast and Playwright browser tests before deploying on main. No backend, account, private notes or course files are included.
