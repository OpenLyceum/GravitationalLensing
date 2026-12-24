import { expect, test } from "@playwright/test";
import type { Circle, Path } from "scenerystack/scenery";
import { collectAnnouncements, setLocale, textBounds } from "./simPage.js";

test("Microlensing starts with assertions and supports fine keyboard time adjustments", async ({ page }) => {
  await page.goto("/?ea&screens=2");
  const duration = page.getByRole("slider", { name: "Einstein crossing time in days" });
  const eventTime = page.getByRole("slider", { name: "Event time in days" });

  // The impact slider's fine step must change its two-decimal readout.
  const impact = page.getByRole("slider", { name: "Minimum separation in Einstein radii" });
  await impact.press("Shift+ArrowRight");
  await expect(impact).toHaveAttribute("aria-valuetext", "0.29");

  await duration.press("Shift+ArrowRight");
  await expect(duration).toHaveAttribute("aria-valuenow", "16.2");
  await eventTime.press("Shift+ArrowRight");
  await expect(eventTime).toHaveAttribute("aria-valuenow", "-31.8");

  const play = page.getByRole("button", { name: "Play", exact: true });
  await play.press("Enter");
  await expect(page.getByRole("button", { name: "Pause", exact: true })).toBeVisible();
  await eventTime.press("ArrowRight");
  await expect(play).toBeVisible();
});

test("keyboard focus can enter and leave the empty Simulation preferences panel", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/?ea&screens=2");
  await page.getByRole("button", { name: "Preferences", exact: true }).press("Enter");
  const dialog = page.getByRole("dialog", { name: "Preferences" });
  await dialog.getByRole("tab", { name: "Overview", exact: true }).press("ArrowRight");
  const simulationTab = dialog.getByRole("tab", { name: "Simulation", exact: true });
  await expect(simulationTab).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(simulationTab).not.toBeFocused();
  await page.keyboard.press("ArrowUp");
  await expect(simulationTab).toBeFocused();
  expect(errors).toEqual([]);
});

test("the marker stays on the curve when shuffled listeners rescale the axes", async ({ page }) => {
  await page.goto("/?ea&listenerOrder=random(271828)");
  await expect(page.locator("#sim")).toBeVisible();

  const distances = await page.evaluate(async () => {
    // Use Vite's development module URLs to exercise the same seeded emitters as the simulation.
    const modelUrl = "/src/microlensing/model/MicrolensingModel.ts";
    const plotUrl = "/src/microlensing/view/LightCurveNode.ts";
    const { MicrolensingModel } = (await import(
      modelUrl
    )) as typeof import("../../src/microlensing/model/MicrolensingModel.js");
    const { LightCurveNode } = (await import(
      plotUrl
    )) as typeof import("../../src/microlensing/view/LightCurveNode.js");
    const model = new MicrolensingModel();
    model.dayProperty.value = 0;
    const plot = new LightCurveNode(model);
    try {
      const curve = plot.children.filter((node) => node.constructor.name === "Path").at(-3) as Path | undefined;
      const marker = plot.children.find((node) => node.constructor.name === "Circle") as Circle | undefined;
      if (!(curve && marker)) {
        throw new Error("The light curve and its marker must be present");
      }
      return [0.1, 1.5, 0.28, 0.1, 0.28, 0.1, 1.5, 0.1].map((impact) => {
        model.impactProperty.value = impact;
        const shape = curve.shape;
        if (!shape) {
          throw new Error("The light curve must have a shape");
        }
        return Math.abs(marker.y - shape.bounds.minY);
      });
    } finally {
      plot.dispose();
      model.dispose();
    }
  });
  expect(Math.max(...distances)).toBeLessThan(1e-6);
});

test("the crossing-time slider announces the event length and the unchanged peak", async ({ page }) => {
  await page.goto("/?ea&screens=2");
  const announcements = await collectAnnouncements(page);
  const duration = page.getByRole("slider", { name: "Einstein crossing time in days" });
  await duration.press("ArrowRight");
  await expect.poll(announcements).toContain("Event lasts longer. Peak brightness unchanged at 3.68");
  await duration.press("ArrowLeft");
  await expect.poll(announcements).toContain("Event is shorter. Peak brightness unchanged at 3.68");
});

test("the light curve is drawn within half a pixel of the exact magnification", async ({ page }) => {
  await page.goto("/?ea");
  await expect(page.locator("#sim")).toBeVisible();
  const largestError = await page.evaluate(async () => {
    const modelUrl = "/src/microlensing/model/MicrolensingModel.ts";
    const plotUrl = "/src/microlensing/view/LightCurveNode.ts";
    const { MicrolensingModel } = (await import(
      modelUrl
    )) as typeof import("../../src/microlensing/model/MicrolensingModel.js");
    const { LightCurveNode } = (await import(
      plotUrl
    )) as typeof import("../../src/microlensing/view/LightCurveNode.js");
    const model = new MicrolensingModel();
    const plot = new LightCurveNode(model);
    const curve = plot.children.filter((node) => node.constructor.name === "Path").at(-3) as Path;
    const marker = plot.children.find((node) => node.constructor.name === "Circle") as Circle;
    let error = 0;
    for (const [impact, duration] of [
      [0.1, 5],
      [0.1, 30],
      [0.28, 16],
      [1.5, 5],
    ] as const) {
      model.impactProperty.value = impact;
      model.einsteinDaysProperty.value = duration;
      const points = curve.shape?.subpaths[0]?.points ?? [];
      for (let day = -59.97; day < 60; day += 0.03) {
        model.dayProperty.value = day;
        const next = points.findIndex((point) => point.x > marker.x);
        const start = points[next - 1];
        const end = points[next];
        if (!(start && end)) {
          throw new Error("The curve must span the marker");
        }
        const drawn = start.y + ((end.y - start.y) * (marker.x - start.x)) / (end.x - start.x);
        error = Math.max(error, Math.abs(drawn - marker.y));
      }
    }
    plot.dispose();
    model.dispose();
    return error;
  });
  expect(largestError).toBeLessThan(0.5);
});

test("labels stay in place when the language changes after start-up", async ({ page }) => {
  await page.goto("/?ea&screens=2");
  await expect(page.getByRole("slider", { name: "Event time in days" })).toBeAttached();
  for (const [locale, peak, timeAxis] of [
    ["fr", "Passage au plus près", "Jours depuis le passage au plus près"],
    ["es", "Máximo acercamiento", "Días desde el máximo acercamiento"],
  ] as const) {
    await setLocale(page, locale);
    const frame = await textBounds(page, "60");
    const baseline = await textBounds(page, locale === "fr" ? "Luminosité sans lentille" : "Brillo sin lente");
    const legend = await textBounds(page, peak);
    const axis = await textBounds(page, timeAxis);
    const origin = await textBounds(page, "0");
    // The right-most tick label is centered on the plot's right edge, the "0" label on its center.
    expect(Math.abs(baseline.maxX - (frame.minX + frame.maxX) / 2)).toBeLessThan(1.5);
    expect(legend.maxX).toBeLessThan(baseline.minX);
    expect(Math.abs((axis.minX + axis.maxX) / 2 - (origin.minX + origin.maxX) / 2)).toBeLessThan(1.5);
  }
});
