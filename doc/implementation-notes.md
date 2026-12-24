# Gravitational Lensing — Implementation Notes

Notes for maintainers. The physics, ranges and presets are in [model.md](./model.md).

## Architecture

```
src/galaxy/          GalaxyLensingScreen, GalaxyLensingModel, GalaxyLensingScreenView
  model/GalaxyLens.ts       pure SIS functions: sourcePlaneScale, centerImagePattern
  view/GalaxyFieldNode.ts   sky panel: stars, lensed image, guides, draggable lens
  view/GalaxyImageNode.ts   backward ray tracing onto a canvas
src/microlensing/    MicrolensingScreen, MicrolensingModel, MicrolensingScreenView
  model/PointLens.ts        pure point-lens functions: lensSeparation, pointMagnification
  view/LightCurveNode.ts    A(t) plot with current-time marker
  view/StarTrajectoryNode.ts  sky diagram of the source track
src/common/LensingViewElements.ts   label, legend, readout and sliderControl helpers
src/GravitationalLensingConstants.ts   GALAXY and MICRO ranges/presets, LAYOUT sizes
```

The two screens share no model state. Physics lives in the two pure function files, which the
tests call directly; the models only hold Properties.

- `GalaxyLensingModel`: `lensPositionProperty`, fixed `lensBoundsProperty`,
  `einsteinRadiusProperty`, `showGuidesProperty`, and `selectPreset()`. The source is always at
  the origin, so the lens position *is* the lens–source separation.
- `MicrolensingModel`: `impactProperty`, `einsteinDaysProperty`, `dayProperty`,
  `isPlayingProperty` and a derived `magnificationProperty`. `step(dt)` advances
  `dt × playbackDaysPerSecond` days; `advanceDays()` clamps at +60 and stops playback, and
  setting `isPlayingProperty` true at +60 rewinds to −60.
- `src/preferences/` declares one startup-only query parameter and has no Simulation-tab
  controls (see below).

## Query parameters

| Parameter | Type | Default | Effect |
|---|---|---|---|
| `galaxyPreset` | `single` \| `double` \| `arcs` \| `ring` | `double` | Galaxy screen starts on that alignment preset; Reset All returns to it. |

It is startup-only, because the preset buttons already switch alignment live. `GalaxyLensingScreen`
matches the value against `GALAXY_PRESET_NAMES` and passes it to the `GalaxyLensingModel`
constructor. The constructor calls `selectPreset()` and then makes the resulting position the
initial value of `lensPositionProperty`. An unknown value warns and falls back to `double`.

## Key design decisions

- **Backward ray tracing, not image solving.** `GalaxyImageNode` maps each canvas pixel through
  `sourcePlaneScale()` into a precomputed 256 × 256 procedural source texture. Arcs, rings and
  image parity then come out of the lens equation without special cases. Pixel model coordinates
  are cached per column and row at construction.
- **Repaint only when dirty.** A `Multilink` on lens position, Einstein radius and the two image
  colours sets a `dirty` flag; `paintCanvas()` re-traces only then and otherwise redraws the
  offscreen buffer. Stars, guides and the lens stay ordinary Scenery nodes on top.
- **The Two images preset (`double`) scales with `θE`** (`selectPreset`), because a fixed offset would leave the
  two-image regime at the smallest `θE`. The other presets are fixed and stay valid over the full
  range; `tests/LensModels.test.ts` checks this at both ends of the range.
- **Light-curve axis rescales with `u₀`.** `LightCurveNode` picks a flux tick step from the peak
  `A(u₀)` and rebuilds its transform, then repositions the marker inside the same listener (as
  well as on `dayProperty` changes). Keeping both in one listener means a shuffled listener order
  can never leave the marker on the old scale.
- **Light-curve samples follow the peak width.** `LightCurveNode` spaces its samples evenly in
  `asinh(t / (u₀ tE))`, so short, close events keep a sharp peak that the marker stays on.
- **Alignment snap.** `GalaxyLensingModel.snapToAlignment()` runs when a lens drag ends. Its distance
  (0.02″) is less than one Shift+arrow step (0.022″), so the keyboard can leave the centre again.
- **Slider snapping vs keyboard steps.** `sliderControl` snaps pointer drags to the step through
  `constrainValue`, while the keyboard uses `keyboardStep = step` and
  `shiftKeyboardStep = step / 5` (0.2 days on the time sliders), but never less than one digit of the
  readout (0.01 for the impact slider). The time-axis readouts show one
  decimal so the fine keyboard step is visible and appears in `aria-valuenow`.
- **Sky diagram keeps equal sky scales.** `StarTrajectoryNode` sets both axes from the horizontal
  range `max(2.6, 60 / tE)` Einstein radii, so the track geometry is not distorted.
- **Empty preferences tab gets finite bounds.** `GravitationalLensingPreferencesNode` gives its
  empty content `localBounds` of 1 × 1 px so keyboard focus can enter and leave the Simulation
  tab without a highlight error.

## Accessibility

- The lens is one focusable node with a `RichDragListener` sharing the sky's
  `ModelViewTransform2` across mouse, touch and keyboard (keyboard drag 8 px, Shift 2 px). It uses
  `AccessibleDraggableOptions`, so screen readers pass the arrow keys through. On drag end
  it announces the centre-image pattern and the separation.
- Preset buttons, the Einstein-radius slider and the impact slider announce the resulting image
  pattern or peak magnification; the crossing-time slider announces a longer
  or shorter event with the same peak; the event-time slider announces the day and current
  magnification.
- Each screen has a live `*ScreenSummaryContent`, a `*KeyboardHelpContent`, and an explicit
  `pdomOrder` with Reset All last (Galaxy: lens, presets, radius, guides; Microlensing: time
  controls, time slider, impact, crossing time).

## Testing

- `tests/LensModels.test.ts`: SIS mapping at, inside and outside `θE` (including the reversed
  inner image); presets keep their image pattern at both ends of the `θE` range; the
  `galaxyPreset` start-up alignment and Reset All back to it; point-lens peak
  value, symmetry and baseline; playback stop at +60, rewind on replay, and reset.
- `tests/browser/microlensing.spec.ts` (Playwright): `?ea` start-up; Shift+Arrow gives
  0.2-day steps on both time sliders; scrubbing the time slider pauses playback; keyboard
  navigation into the empty Simulation preferences tab; and under
  `?listenerOrder=random(271828)` the marker stays on the rescaled curve as `u₀` changes.
  It also checks the drawn curve against the exact magnification, the crossing-time announcement
  and label positions after a language change.
- `tests/browser/galaxy.spec.ts` (Playwright): mouse and keyboard alignment, Reset All during a
  drag, the lens role, and slider value text and hint position after a language change.
- `tests/memory-leak.test.ts` covers both models and the four custom nodes (`GalaxyFieldNode`,
  `GalaxyImageNode`, `LightCurveNode`, `StarTrajectoryNode`).
