/**
 * gravitationalLensingQueryParameters.ts
 *
 * Sim-specific startup query parameters. This is the single place where every
 * sim-specific query parameter is declared and documented. Public-facing
 * parameters (intended for end users / sharing links) must set `public: true`.
 *
 * ── How to add a query parameter ──────────────────────────────────────────────
 * 1. Add an entry below with a `type`, `defaultValue`, and (if user-facing)
 *    `public: true`. Add `isValidValue` to bound numeric ranges.
 * 2. If it should also be user-editable at runtime, surface it as a preference
 *    in GravitationalLensingPreferencesModel (initialize that Property from this query parameter).
 *
 * `galaxyPreset` is startup-only: the Galaxy screen already has the four preset
 * buttons, so it chooses where the screen (and its Reset All) starts rather than
 * adding a Preferences control.
 *
 * Usage: append e.g. `?galaxyPreset=ring` to the sim URL.
 */
import { logGlobal } from "scenerystack/phet-core";
import { QueryStringMachine } from "scenerystack/query-string-machine";
import { GALAXY_PRESET_NAMES } from "../GravitationalLensingConstants.js";
import GravitationalLensingNamespace from "../GravitationalLensingNamespace.js";

const gravitationalLensingQueryParameters = QueryStringMachine.getAll({
  /**
   * The lens–source alignment the Galaxy screen starts on, using the preset
   * buttons' names: `single` (one image), `double` (two images, the default),
   * `arcs` or `ring` (an Einstein ring). Reset All returns to it. A teacher can
   * open the lesson on the striking Einstein ring, or start from a single image
   * and ask students to find the alignment that splits it.
   */
  galaxyPreset: {
    type: "string",
    defaultValue: "double",
    validValues: GALAXY_PRESET_NAMES,
    public: true,
  },
});

GravitationalLensingNamespace.register("gravitationalLensingQueryParameters", gravitationalLensingQueryParameters);

// Log query parameters (for the console / PhET-iO).
logGlobal("phet.chipper.queryParameters");

export default gravitationalLensingQueryParameters;
