import { expect, type Page, test } from "@playwright/test";
import { collectAnnouncements, setLocale, textBounds } from "./simPage.js";

const LENS_NAME = "Foreground galaxy position";

/** Page position of the lens center. */
async function lensCenter(page: Page): Promise<{ x: number; y: number }> {
  const box = await page.getByRole("application", { name: LENS_NAME }).boundingBox();
  if (!box) {
    throw new Error("The lens must be on the page");
  }
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

test("dragging the lens onto the source with the mouse reports an Einstein ring", async ({ page }) => {
  // The Ring preset puts the lens on the source, which gives the drop point.
  await page.goto("/?ea&screens=1");
  const announcements = await collectAnnouncements(page);
  const start = await lensCenter(page);
  await page.getByRole("button", { name: "Ring", exact: true }).press("Enter");
  await expect.poll(async () => (await lensCenter(page)).x).toBeGreaterThan(start.x + 20);
  const target = await lensCenter(page);
  await page.getByRole("button", { name: "Two images", exact: true }).press("Enter");
  await expect.poll(async () => (await lensCenter(page)).x).toBeCloseTo(start.x, 0);

  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(target.x, target.y, { steps: 5 });
  await page.mouse.up();
  await expect.poll(announcements).toContain("Einstein ring. Separation 0.00 arcseconds.");
});

test("keyboard steps align the lens, and a fine step leaves the ring again", async ({ page }) => {
  await page.goto("/?ea&screens=1");
  const announcements = await collectAnnouncements(page);
  const lens = page.getByRole("application", { name: LENS_NAME });
  await expect(lens).toHaveAttribute("aria-roledescription", "movable");

  // The default position is 64.6 px left of and 21.5 px above the center.
  for (let i = 0; i < 8; i++) {
    await lens.press("ArrowRight");
  }
  for (let i = 0; i < 2; i++) {
    await lens.press("ArrowDown");
  }
  // The second fine step ends 1.6 px from the center, inside the snap distance.
  for (let i = 0; i < 2; i++) {
    await lens.press("Shift+ArrowDown");
  }
  await expect.poll(announcements).toContain("Einstein ring. Separation 0.00 arcseconds.");
  await lens.press("Shift+ArrowRight");
  await expect.poll(announcements).toContain("Two images of the source center. Separation 0.02 arcseconds.");
});

test("Reset All ends a drag in progress", async ({ page }) => {
  await page.goto("/?ea&screens=1");
  await page.getByRole("slider").first().waitFor({ state: "attached" });
  const start = await lensCenter(page);
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(start.x + 80, start.y + 30, { steps: 3 });
  await expect.poll(async () => (await lensCenter(page)).x).toBeGreaterThan(start.x + 60);
  await page.getByRole("button", { name: "Reset All", exact: true }).press("Enter");
  await expect.poll(async () => (await lensCenter(page)).x).toBeCloseTo(start.x, 0);
  await page.mouse.move(start.x + 120, start.y + 40, { steps: 3 });
  // Two frames: one to handle the move, one to update the page.
  await page.evaluate(
    () => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
  );
  expect((await lensCenter(page)).x).toBeCloseTo(start.x, 0);
  await page.mouse.up();
});

test("the radius slider states its unit and the drag hint stays put in every language", async ({ page }) => {
  await page.goto("/?ea&screens=1");
  const slider = page.getByRole("slider");
  await expect(slider).toHaveAttribute("aria-valuetext", /^1\.15 arcseconds/);
  const english = await textBounds(page, "Drag the amber galaxy.");
  await setLocale(page, "fr");
  await expect(slider).toHaveAttribute("aria-valuetext", /^1\.15 secondes d’arc/);
  expect((await textBounds(page, "Déplacez la galaxie ambrée.")).maxX).toBeCloseTo(english.maxX, 0);
  await setLocale(page, "es");
  expect((await textBounds(page, "Arrastra la galaxia ámbar.")).maxX).toBeCloseTo(english.maxX, 0);
});
