/** Relative motion of the background star past the fixed foreground lens. */
import { Multilink } from "scenerystack/axon";
import { Vector2 } from "scenerystack/dot";
import { Shape } from "scenerystack/kite";
import { ModelViewTransform2 } from "scenerystack/phetcommon";
import { Circle, Node, Path } from "scenerystack/scenery";
import { EINSTEIN_RADIUS_LINE, workFrame } from "../../common/LensingViewElements.js";
import Colors from "../../GravitationalLensingColors.js";
import { MICRO, PANEL_CORNER_RADIUS } from "../../GravitationalLensingConstants.js";
import type { MicrolensingModel } from "../model/MicrolensingModel.js";

const WIDTH = 268;
const HEIGHT = 108;
const LENS_RADIUS = 6;

export class StarTrajectoryNode extends Node {
  private readonly trajectoryLink: Pick<ReturnType<typeof Multilink.multilink>, "dispose">;

  public constructor(model: MicrolensingModel) {
    const lens = new Circle(LENS_RADIUS, {
      fill: Colors.lensColorProperty,
      stroke: Colors.fieldColorProperty,
      lineWidth: 1.5,
    });
    // Drawn over the source, which can cover the lens at closest approach.
    const lensOutline = new Circle(LENS_RADIUS, { stroke: Colors.lensColorProperty, lineWidth: 1.5 });
    // Shows the scale of the diagram, which changes with the crossing time.
    const einsteinCircle = new Circle(1, EINSTEIN_RADIUS_LINE);
    const separationLine = new Path(null, { stroke: Colors.peakColorProperty, lineDash: [3, 3] });
    const path = new Path(null, { stroke: Colors.gridColorProperty, lineWidth: 2 });
    const source = new Circle(5, {
      fill: Colors.imageColorProperty,
      stroke: Colors.fieldColorProperty,
      lineWidth: 1.5,
    });
    super({
      children: [
        workFrame(WIDTH, HEIGHT),
        new Node({
          clipArea: Shape.roundRectangle(0, 0, WIDTH, HEIGHT, PANEL_CORNER_RADIUS, PANEL_CORNER_RADIUS),
          children: [einsteinCircle],
        }),
        path,
        lens,
        source,
        separationLine,
        lensOutline,
      ],
    });

    this.trajectoryLink = Multilink.multilink(
      [model.dayProperty, model.impactProperty, model.einsteinDaysProperty, model.magnificationProperty],
      (day, impact, duration, flux) => {
        // Set both scales from the x range so that equal distances on the sky have equal lengths.
        const horizontalRange = Math.max(2.6, MICRO.halfWindowDays / duration);
        const scale = (WIDTH - 24) / (2 * horizontalRange);
        const transform = ModelViewTransform2.createSinglePointScaleInvertedYMapping(
          Vector2.ZERO,
          new Vector2(WIDTH / 2, HEIGHT - 15),
          scale,
        );
        lens.center = transform.modelToViewXY(0, 0);
        lensOutline.center = lens.center;
        einsteinCircle.center = lens.center;
        einsteinCircle.radius = scale;
        const trackY = transform.modelToViewY(impact);
        path.shape = new Shape().moveTo(12, trackY).lineTo(WIDTH - 12, trackY);
        separationLine.shape = new Shape().moveTo(lens.x, lens.y).lineTo(lens.x, trackY);
        source.center = transform.modelToViewXY(day / duration, impact);
        source.radius = 4 + Math.min(5, Math.sqrt(flux) - 1);
      },
    );
  }

  public override dispose(): void {
    this.trajectoryLink.dispose();
    super.dispose();
  }
}
