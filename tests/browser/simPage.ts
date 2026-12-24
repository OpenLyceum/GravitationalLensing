/** Helpers that read the running simulation from a Playwright page. */
import type { Page } from "@playwright/test";
import type { Property } from "scenerystack/axon";
import type { Node } from "scenerystack/scenery";

type SimWindow = {
  phet: {
    joist: {
      localeProperty: Property<string>;
      sim: { selectedScreenProperty: Property<{ view: Node }> };
    };
  };
  announcements: string[];
};

/** Start recording live-region text; the returned function gives everything announced so far. */
export async function collectAnnouncements(page: Page): Promise<() => Promise<string>> {
  await page.getByRole("slider").first().waitFor({ state: "attached" });
  await page.evaluate(() => {
    const simWindow = window as unknown as SimWindow;
    simWindow.announcements = [];
    const observer = new MutationObserver((records) => {
      for (const { target } of records) {
        const element = target instanceof Element ? target : target.parentElement;
        const text = element?.closest("[aria-live]")?.textContent;
        if (text) {
          simWindow.announcements.push(text);
        }
      }
    });
    observer.observe(document.body, { childList: true, characterData: true, subtree: true });
  });
  return () => page.evaluate(() => (window as unknown as SimWindow).announcements.join("\n"));
}

/** Switch the language of the running simulation, as the Preferences dialog does. */
export async function setLocale(page: Page, locale: string): Promise<void> {
  await page.evaluate((value) => {
    (window as unknown as SimWindow).phet.joist.localeProperty.value = value;
  }, locale);
}

/** Bounds, in page pixels, of the one text node on the selected screen that shows `text`. */
export function textBounds(page: Page, text: string): Promise<{ minX: number; maxX: number }> {
  return page.evaluate((wanted) => {
    const matches: Node[] = [];
    const visit = (node: Node): void => {
      if ("string" in node && node.string === wanted) {
        matches.push(node);
      }
      node.children.forEach(visit);
    };
    visit((window as unknown as SimWindow).phet.joist.sim.selectedScreenProperty.value.view);
    const [match] = matches;
    if (!match || matches.length > 1) {
      throw new Error(`Expected one "${wanted}" text, found ${matches.length}`);
    }
    const { minX, maxX } = match.globalBounds;
    return { minX, maxX };
  }, text);
}
