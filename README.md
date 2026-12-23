# Gravitational Lensing

[Run Gravitational Lensing](https://openlyceum.github.io/GravitationalLensing/)

## Features

- **Galaxy Lensing** — Drag the foreground galaxy or use the alignment presets to explore one image,
  two images, distorted arcs, and a full Einstein ring. Adjust the Einstein radius and show alignment guides.
  Share a link such as `?galaxyPreset=ring` to open the screen on a chosen alignment.
- **Microlensing** — Play, step, or scrub a stellar flyby. Change the minimum separation and Einstein crossing
  time and compare the relative brightness and peak.
- Keyboard controls, screen-reader summaries, projector mode, and English, French, and Spanish interfaces.

## Quick Start

With Node.js 26 or newer, run `npm ci` and `npm start`. Open the local link printed by Vite.

## Scripts

| Command | Description |
|---|---|
| `npm start` / `npm run dev` | Start Vite dev server |
| `npm run build` | Type-check + production build → `dist/` |
| `npm run build:single` | Type-check + self-contained single-file HTML build |
| `npm run preview` | Preview the production build locally |
| `npm test` | Run model and lifecycle tests |
| `npm run test:watch` | Vitest in watch mode |
| `npm run test:browser` | Run the sim's Playwright specs in `tests/browser/` |
| `npm run test:fuzz` | Playwright fuzz smoke: pointer (`?fuzz`) + keyboard (`?fuzzBoard`), with `?ea`, 30s each |
| `npm run test:fuzz -- 90` | Same fuzz for 90 seconds (`--duration 90` or `FUZZ_DURATION=90` also work) |
| `npm run test:fuzz:quick` | Shorter fuzz smoke (10s) |
| `npm run test:fuzz:long` | Longer fuzz smoke (300s) |
| `npm run test:soak` | By-hand leak soaks: headless, then browser |
| `npm run test:soak:headless` | Headless soak only (`tests/soak/headless.soak.ts`) |
| `npm run test:soak:browser` | Browser soak only (`tests/soak/browser.spec.ts`) |
| `npm run test:architecture` | Node tests of the dependency-cruiser and Biome plugin rules |
| `npm run check` | TypeScript type check (sources, scripts and tests) |
| `npm run watch` | TypeScript type check in watch mode |
| `npm run lint` | Biome check (warnings fail too) |
| `npm run check:unused` / `npm run knip` | Report unused files, exports, and dependencies (also a required CI step) |
| `npm run check:architecture` | dependency-cruiser layer and cycle rules on `src/` (also in pre-push, release and CI) |
| `npm run format` | Auto-format all files |
| `npm run fix` | Lint + auto-fix |
| `npm run icons` | Regenerate PNG icons from `public/icons/icon.svg` |
| `npm run release` | `check && lint && check:architecture && build && test`, then version patch + push tags |
| `npm run clean` | Remove `dist/` |

## Tech Stack

SceneryStack, TypeScript, Vite, and Vitest. See [the model notes](doc/model.md) for the lens equations and assumptions.

## License

AGPL-3.0-or-later. See the [OpenLyceum license](https://github.com/OpenLyceum/.github/blob/main/LICENSE).

## Contributing

See the [OpenLyceum contribution guide](https://github.com/OpenLyceum/.github/blob/main/CONTRIBUTING.md).
