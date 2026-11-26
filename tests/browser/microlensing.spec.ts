import { expect, test } from "@playwright/test";
import type { Circle, Path } from "scenerystack/scenery";

test("Microlensing starts with assertions and supports fine keyboard time adjustments", async ({ page }) => {
  await page.goto("/?ea&screens=2");
  const duration = page.getByRole("slider", { name: "Einstein crossing time in days" });
  const eventTime = page.getByRole("slider", { name: "Event time in days" });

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
