/** Shared visual primitives for work areas and controls. */
import { type NumberProperty, PatternStringProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { Dimension2, type Range, roundSymmetric, toFixed } from "scenerystack/dot";
import { Shape } from "scenerystack/kite";
import { StringUtils } from "scenerystack/phetcommon";
import { Circle, HBox, Path, type PathOptions, Rectangle, Text, type TextOptions, VBox } from "scenerystack/scenery";
import { HSlider } from "scenerystack/sun";
import { Tandem } from "scenerystack/tandem";
import Colors from "../GravitationalLensingColors.js";
import { LAYOUT, PANEL_CORNER_RADIUS } from "../GravitationalLensingConstants.js";
import { GRAVITATIONAL_LENSING_SLIDER_OPTIONS } from "./GravitationalLensingControlOptions.js";

/** Line styles shared by the diagrams and their legends. */
export const EINSTEIN_RADIUS_LINE = {
  stroke: Colors.lensColorProperty,
  lineWidth: 1.5,
  lineDash: [6, 7],
} satisfies PathOptions;
export const UNLENSED_SOURCE_LINE = {
  stroke: Colors.imageColorProperty,
  lineWidth: 2,
  lineDash: [2, 4],
} satisfies PathOptions;

/** Long enough for two dashes of the Einstein-radius line. */
const LINE_SWATCH_LENGTH = 20;

export function label(value: string | TReadOnlyProperty<string>, options: TextOptions = {}): Text {
  return new Text(value, { font: "15px sans-serif", fill: Colors.textColorProperty, ...options });
}

export function legend(
  value: TReadOnlyProperty<string>,
  colorProperty: TReadOnlyProperty<import("scenerystack/scenery").Color>,
): HBox {
  return new HBox({
    spacing: 7,
    children: [new Circle(4, { fill: colorProperty }), label(value, { font: "13px sans-serif", maxWidth: 175 })],
  });
}

/** Legend entry for an outline, drawn with a sample of its line style. */
export function lineLegend(value: TReadOnlyProperty<string>, lineOptions: PathOptions): HBox {
  return new HBox({
    spacing: 7,
    children: [
      new Path(Shape.lineSegment(0, 0, LINE_SWATCH_LENGTH, 0), lineOptions),
      label(value, { font: "13px sans-serif", maxWidth: 175 }),
    ],
  });
}

export function workFrame(width: number, height: number): Rectangle {
  return new Rectangle(0, 0, width, height, {
    cornerRadius: PANEL_CORNER_RADIUS,
    fill: Colors.fieldColorProperty,
    stroke: Colors.panelBorderColorProperty,
  });
}

export function readout(
  valueProperty: TReadOnlyProperty<number>,
  digits: number,
  patternProperty: TReadOnlyProperty<string>,
): PatternStringProperty<{ value: TReadOnlyProperty<number> }> {
  return new PatternStringProperty(patternProperty, { value: valueProperty }, { decimalPlaces: digits });
}

export function sliderControl(
  valueProperty: NumberProperty,
  range: Range,
  titleProperty: TReadOnlyProperty<string>,
  accessibleNameProperty: TReadOnlyProperty<string>,
  step: number,
  digits: number,
  patternProperty: TReadOnlyProperty<string>,
  width: number,
  options?: {
    readonly pause?: () => void;
    /** Wraps the rounded value for assistive technology, for a control whose name does not state the unit. */
    readonly accessibleValuePatternProperty?: TReadOnlyProperty<string>;
    readonly pdomCreateContextResponseAlert?: (
      mappedValue: number,
      value: number,
      valueOnStart: number,
    ) => string | null;
  },
): VBox {
  const roundToReadout = (value: number) => Number(toFixed(value, digits));
  const accessiblePatternProperty = options?.accessibleValuePatternProperty;
  const track = new HSlider(valueProperty, range, {
    ...GRAVITATIONAL_LENSING_SLIDER_OPTIONS,
    trackSize: new Dimension2(width, 4),
    thumbSize: new Dimension2(18, 25),
    accessibleName: accessibleNameProperty,
    keyboardStep: step,
    // A fine step must still change the readout.
    shiftKeyboardStep: Math.max(step / 5, 10 ** -digits),
    pdomMapValue: roundToReadout,
    pdomCreateAriaValueText: (_mappedValue, value) => {
      const text = String(roundToReadout(value));
      return accessiblePatternProperty ? StringUtils.fillIn(accessiblePatternProperty.value, { value: text }) : text;
    },
    pdomDependencies: accessiblePatternProperty ? [accessiblePatternProperty] : [],
    constrainValue: (value) =>
      Math.max(range.min, Math.min(range.max, Number(toFixed(roundSymmetric(value / step) * step, digits)))),
    ...(options?.pause ? { startDrag: options.pause } : {}),
    ...(options?.pdomCreateContextResponseAlert
      ? { pdomCreateContextResponseAlert: options.pdomCreateContextResponseAlert }
      : {}),
    tandem: Tandem.OPT_OUT,
  });
  const valueStringProperty = readout(valueProperty, digits, patternProperty);
  return new VBox({
    align: "left",
    spacing: 4,
    children: [
      new HBox({
        spacing: 9,
        children: [
          label(titleProperty, { maxWidth: width - 80 }),
          label(valueStringProperty, { font: "bold 15px sans-serif", fill: Colors.accentColorProperty }),
        ],
      }),
      track,
    ],
  });
}

export function sidebarOptions(x: number) {
  return {
    x,
    y: LAYOUT.workTop,
    minWidth: LAYOUT.sidebarWidth,
    xMargin: LAYOUT.panelInset,
    yMargin: LAYOUT.panelInset,
  };
}
