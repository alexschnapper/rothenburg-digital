import { join } from "node:path";
import { pathToFileURL } from "node:url";

import { expect, test } from "@playwright/test";

/**
 * Doppelte Schriftgröße (WCAG 1.4.4, #192): Standardschrift des Browsers auf
 * 32 statt 16 px, wie in den Einstellungen von Browser oder Gerät. Nichts darf
 * seitlich überlaufen, aus dem Bild ragen oder abgeschnitten sein. Strenger als
 * die Norm, weil auch Handybreiten dabei sind.
 */
test.use({ launchOptions: { args: ["--blink-settings=defaultFontSize=32"] } });

const PAGES = [
  "/",
  "/daten",
  "/essen-trinken",
  "/einkaufen",
  "/sehenswuerdigkeiten",
  "/parken",
  "/notfall-hitze",
  "/kosten",
  "/projekte",
  "/ueber",
  "/datenschutz",
  "/teaser.html",
  "/gibt-es-nicht",
  // Statische Fehlerseite, alle sieben haben denselben Aufbau
  pathToFileURL(join(__dirname, "../error_docs/bad_gateway.html")).href,
];

for (const path of PAGES) {
  test(`doppelte Schrift: ${path.split("/").at(-1) || "Startseite"}`, async ({ page }) => {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).fontSize)).toBe("32px");
    if (path === "/") await page.locator("#chat summary").click();

    for (const width of [320, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      const problems = await page.evaluate(() => {
        const found = new Set<string>();
        const root = document.documentElement;
        if (root.scrollWidth > root.clientWidth) found.add(`Seite ${root.scrollWidth - root.clientWidth} px zu breit`);

        // Der Sprunglink darf ohne Fokus nicht ins Bild ragen
        const skip = document.querySelector(".skip-link");
        if (skip && skip.getBoundingClientRect().bottom > 0) found.add("Sprunglink sichtbar");

        const ignored = (element: Element) =>
          element.closest('.sr-only, .skip-link, nextjs-portal, script, style, option, svg, [style*="-9999px"]') !== null;
        const inScroller = (element: Element) => {
          for (let parent = element.parentElement; parent && parent !== document.body; parent = parent.parentElement) {
            if (/auto|scroll/.test(getComputedStyle(parent).overflowX)) return true;
          }
          return false;
        };

        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          const parent = node.parentElement!;
          if (!node.textContent?.trim() || ignored(parent) || inScroller(parent)) continue;
          const range = document.createRange();
          range.selectNodeContents(node);
          // Kasten, in dem der Text steht: Rand oder Hintergrund nicht überragen
          const box = parent.closest("li, div, section, p")?.getBoundingClientRect();
          for (const rect of range.getClientRects()) {
            if (rect.width < 2) continue;
            const text = node.textContent.trim().slice(0, 40);
            if (rect.right > innerWidth + 1 || rect.left < -1) found.add(`Aus dem Bild: „${text}“`);
            else if (box && rect.right > box.right + 2) found.add(`Aus dem Kasten: „${text}“`);
          }
        }

        for (const element of document.querySelectorAll("body *")) {
          if (ignored(element) || !(element as HTMLElement).offsetParent) continue;
          const { overflowX, overflowY } = getComputedStyle(element);
          const cut =
            (/hidden|clip/.test(overflowX) && element.scrollWidth > element.clientWidth + 1) ||
            (/hidden|clip/.test(overflowY) && element.scrollHeight > element.clientHeight + 1);
          if (cut) found.add(`Abgeschnitten: „${element.textContent?.trim().slice(0, 40)}“`);
        }
        return [...found].slice(0, 8);
      });
      expect.soft(problems, `bei ${width} px`).toEqual([]);
    }
  });
}
