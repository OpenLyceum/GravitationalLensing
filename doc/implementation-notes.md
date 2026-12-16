# Implementation notes

## Architecture

Two independent screens live under `src/galaxy/` (`GalaxyLensingScreen`, `GalaxyLensingModel`, `GalaxyLensingScreenView`) and `src/microlensing/` (`MicrolensingScreen`, `MicrolensingModel`, `MicrolensingScreenView`). The galaxy's alignment and Einstein radius are independent of the stellar event parameters.

- Pure physics lives in `src/galaxy/model/GalaxyLens.ts` and `src/microlensing/model/PointLens.ts`; ranges, starter alignments, and layout constants live in `src/GravitationalLensingConstants.ts`; theme colours live in `src/GravitationalLensingColors.ts`.
- Shared UI helpers live in `src/common/` (`LensingViewElements.ts`, `GravitationalLensingPanel.ts`, `GravitationalLensingButtonOptions.ts`, `GravitationalLensingControlOptions.ts`).
- `src/preferences/` is an empty scaffold (`GravitationalLensingPreferencesModel.ts`, `GravitationalLensingPreferencesNode.ts`, `gravitationalLensingQueryParameters.ts`). `GravitationalLensingPreferencesNode` gives its empty content container finite `localBounds` (`Bounds2.rect(0, 0, 1, 1)`) so keyboard focus highlights remain valid when navigating into the Simulation preferences tab.

## Rendering and interaction

- `GalaxyImageNode` precomputes a 256×256 source brightness texture. Its offscreen canvas back-traces image pixels on alignment, Einstein radius, or colour-profile changes, reusing its pixel buffer while leaving the foreground galaxy and guides in the Scenery scene (`GalaxyFieldNode`).
- `LightCurveNode` samples the light curve into a Scenery path and rescales the flux axis whenever `impactProperty` or `einsteinDaysProperty` changes, repositioning the current-time marker inside that same listener (and on `dayProperty` updates via `lazyLink`) so shuffled listener orders never leave the marker off the rescaled curve.
- On the Microlensing screen, `sliderControl` pauses playback via `startDrag` when scrubbing the event-time slider. Both the Einstein crossing-time and event-time sliders display one decimal place so fine keyboard steps (`Shift+Arrow`, 0.2 days) are visible in the readout and exposed via `aria-valuenow`.
- Lens dragging in `GalaxyFieldNode` shares one `ModelViewTransform2` across mouse, touch, and keyboard. Each screen provides a live `*ScreenSummaryContent`, `*KeyboardHelpContent`, and explicit wrapper `pdomOrder` with Reset All last.

## Disposal and testing

- `tests/memory-leak.test.ts` checks disposal and garbage collection of `GalaxyLensingModel`, `MicrolensingModel`, `GalaxyFieldNode`, `GalaxyImageNode`, `LightCurveNode`, and `StarTrajectoryNode`.
- `tests/LensModels.test.ts` covers the singular isothermal sphere and point-lens equations and models.
- `tests/browser/microlensing.spec.ts` exercises `?ea` startup, fine keyboard slider adjustments, scrubbing pause, empty Simulation preferences keyboard navigation, and `?listenerOrder=random(...)` chart-marker alignment in Playwright.
- Node >= 26 is required; fleet checks also cover `npm run test:fuzz`, `npm run test:soak`, `npm run check:architecture` / `npm run test:architecture`, and `npm run check:unused`.
