# Gravitational Lensing — Model

The two lens models, their quantities and the ranges the controls allow. Code structure is in
[implementation-notes.md](./implementation-notes.md).

## Overview

Two independent screens, each a thin-lens model with one deflecting mass:

- **Galaxy Lensing** — strong lensing of an extended background galaxy by a foreground galaxy
  modelled as a singular isothermal sphere (SIS). Students drag the lens, change its Einstein
  radius and watch the image turn into one image, two images, arcs or a ring.
- **Microlensing** — a point star lensing a point source star as they drift past each other. The
  images are unresolved, so students see only the combined brightness as a light curve.

Galaxy angles are in arcseconds; microlensing separations are in Einstein radii and times in
days.

## Galaxy lensing

The background galaxy is fixed at the origin; the lens moves. For an image-plane position `θ`
measured from the lens centre, the SIS lens equation gives the source-plane position

$$\boldsymbol\beta = \boldsymbol\theta - \theta_E\,\frac{\boldsymbol\theta}{|\boldsymbol\theta|},$$

where `θE` is the angular Einstein radius. Each image pixel is traced back to `β` and takes the
source brightness found there (surface brightness is conserved), so every image is drawn by
backward ray tracing rather than by solving for image positions.

For the **centre** of the source at lens–source separation `β`:

- `β = 0`: the centre maps to a ring of radius `θE` (an Einstein ring).
- `0 < β < θE`: two images, the inner one on the opposite side of the lens.
- `β ≥ θE`: one image.

The source has finite size, so different parts of it cross the `β = θE` boundary at different
lens positions; that is what produces arcs of visible thickness. The readouts and announcements
describe the multiplicity of the source centre only.

A drag that ends within 0.02″ of the source centre snaps onto it, so that a ring can be reached by hand.

The optional guides show the unlensed source (a dotted circle of the source radius at the origin)
and the tangential critical curve (a dashed circle of radius `θE` around the lens). The amber lens
glow is decoration; it does not dim or add to the lensed light.

| Quantity | Symbol | Units | Range / default |
|---|---|---|---|
| Einstein radius | `θE` | arcsec | 0.55 – 1.45 (default 1.15; slider step 0.05) |
| Lens position | `(x, y)` | arcsec | `\|x\| ≤ 1.93`, `\|y\| ≤ 1.25` (default: the Two images preset) |
| Lens–source separation | `β` | arcsec | "Angular separation" readout, `\|(x, y)\|` |
| Source radius | — | arcsec | 0.31 (fixed; the stylized spiral's faint disk extends to 1.3× this) |
| Field of view | — | arcsec | 7.2 wide (± 3.6) |

**Presets** (Galaxy alignment buttons) set the lens position and keep the current `θE`:

| Preset | Lens position (arcsec) | Centre images |
|---|---|---|
| One image | (−1.86, 0.14) | one, for every allowed `θE` |
| Two images | (−0.72, 0.24) × `θE`/1.15 | two; scaled so the separation stays at ≈ 0.66 `θE` |
| Arcs | (−0.22, 0.13) | two; the source disk covers the point behind the lens, so its images merge into arcs along the critical curve |
| Ring | (0, 0) | ring |

## Stellar microlensing

For a point source moving in a straight line relative to a point lens, the separation in
Einstein radii is

$$u(t) = \sqrt{u_0^2 + (t/t_E)^2},$$

with `t = 0` at closest approach, `u₀` the minimum separation (impact parameter) and `tE` the
time to cross one Einstein radius. The two unresolved images have a combined magnification

$$A(u) = \frac{u^2 + 2}{u\sqrt{u^2 + 4}},$$

which the light curve plots as "Relative brightness" against `t` (baseline 1). "Peak
brightness", `A(u₀)`, is shown beside the current value. Smaller `u₀` raises the peak; larger `tE` broadens the curve at fixed `u₀`. The
sky diagram shows the source's straight track past the lens in Einstein-radius units, with a dashed
circle of one Einstein radius around the lens as its scale.

| Quantity | Symbol | Units | Range / default |
|---|---|---|---|
| Impact parameter ("Minimum separation") | `u₀` | `θE` | 0.1 – 1.5 (default 0.28; slider step 0.02, fine step 0.01) |
| Einstein crossing time | `tE` | days | 5 – 30 (default 16; slider step 1) |
| Event time | `t` | days | −60 to +60 (initial −32) |

Playback runs at 16 days per real second and stops at +60 days; pressing Play at the end
restarts from −60. The step button advances 1 day. Dragging the time slider pauses playback.

## Simplifications and assumptions

- Thin, single lens planes; no cosmological distances. Angles are set directly in arcseconds, so
  the sim makes no claim about lens mass or redshift.
- The galaxy lens is spherical: no ellipticity, external shear or neighbouring mass, so the
  critical curve is a circle and there are no four-image configurations.
- The SIS has a singular core, so there is no faint central image; a real galaxy with a finite
  core can show one.
- The background galaxy is a stylized procedural spiral, not an observed galaxy.
- Microlensing assumes an isolated point lens and point source moving uniformly: no binary
  lenses, parallax, finite-source effects, or light from the lens star.

## References

- Singular isothermal sphere lens equation:
  [MNRAS 445, 1942 (2014), Appendix B](https://academic.oup.com/mnras/article/445/2/1942/1411070).
- Point-lens light curve:
  [ASTR 635 lecture notes (PDF)](https://www.physics.ox.ac.uk/system/files/file_attachments/ASTR_635_notes.pdf).
- B. Paczyński, "Gravitational microlensing by the galactic halo", *ApJ* 304, 1 (1986), for
  `A(u)` and the standard light-curve parameters.
