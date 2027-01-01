import { expect, test } from "@playwright/test";

test.describe("Datenqualität (#80)", () => {
  test("erreichbar über die Startseite, zeigt den eingecheckten Bericht", async ({ page }) => {
    await page.goto("/");
    await page
      .getByRole("navigation", { name: "Offene Daten" })
      .getByRole("link", { name: "Datenqualität" })
      .click();

    await expect(page).toHaveURL(/\/daten$/);
    await expect(
      page.getByRole("heading", { level: 1, name: "Datenqualität der offenen Daten" }),
    ).toBeVisible();
    // Kein Live-Abruf: Die Seite steht auch ohne bydata.
    await expect(page.getByText(/Geprüft wurden \d+ Datensätze/)).toBeVisible();
    await expect(page.getByRole("heading", { name: "Befunde je Datensatz" })).toBeVisible();
    await expect(page.getByRole("link", { name: /Prüfregeln im Quellcode/ })).toBeVisible();
  });
});

test.describe("Dashboard Datenqualität (#84)", () => {
  test.use({ viewport: { width: 1600, height: 1000 } });

  test("Filter über das Formular landen in der Adresse", async ({ page }) => {
    await page.goto("/daten");
    await page.getByRole("combobox", { name: "Regel" }).selectOption("veraltet");
    await page.getByRole("button", { name: "Filter anwenden" }).click();

    // Leere Felder fallen weg, die Adresse bleibt teilbar.
    await expect(page).toHaveURL(/\/daten\?regel=veraltet$/);
    await expect(page.getByText(/Gefiltert nach Regel „Veraltet“/)).toBeVisible();
    // Nur noch eine Spalte, und jede Karte nennt nur diesen Befund.
    const matrix = page.getByRole("region", { name: /Befunde je Datensatz und Prüfregel/ });
    await expect(matrix.getByRole("columnheader")).toHaveCount(2);
    await expect(page.getByText("Warnung · Öffnungszeiten:")).toHaveCount(0);
  });

  test("ein geteilter Link zeigt dieselbe Ansicht, unbekannte Werte zeigen alles", async ({ page }) => {
    await page.goto("/daten?schwere=fehler");
    await expect(page.getByRole("combobox", { name: "Schwere" })).toHaveValue("fehler");
    await expect(page.getByText(/Datensätzen\.$/).first()).toContainText("2 von 18");

    await page.goto("/daten?regel=gibt-es-nicht");
    await expect(page).toHaveURL(/\/daten$/);
    await expect(page.getByText(/Gefiltert nach/)).toHaveCount(0);
  });

  test("Zelle per Tastatur: springt zum Befund", async ({ page }) => {
    await page.goto("/daten");
    const cell = page.getByRole("link", { name: /^Fehler: Leer bei / });
    await cell.focus();
    await expect(cell).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#skg-venus-[a-z-]+--leer$/);
    const target = page.locator(":target");
    await expect(target).toContainText("Fehler · Leer:");
    await expect(target).toBeInViewport();
  });

  test("CSV-Export aller Befunde", async ({ request }) => {
    const response = await request.get("/daten/befunde.csv");
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("text/csv");
    expect(response.headers()["content-disposition"]).toMatch(/attachment; filename="befunde-\d{4}-\d{2}-\d{2}\.csv"/);
    // BOM für Excel; `text()` würde ihn beim Dekodieren verschlucken.
    const body = await response.body();
    expect([...body.subarray(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
    const lines = (await response.text()).trim().split("\r\n");
    expect(lines[0]).toMatch(/^\uFEFF?Datensatz-ID;Datensatz;Ampel;Regel;/);
    expect(lines.length).toBeGreaterThan(1);

    const filtered = await request.get("/daten/befunde.csv?regel=veraltet");
    const rows = (await filtered.text()).trim().split("\r\n").slice(1);
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every((row) => row.includes(";veraltet;Veraltet;"))).toBe(true);
  });

  test("Druckansicht ohne Filter und Navigation, Matrix sichtbar", async ({ page }) => {
    await page.goto("/daten");
    await page.emulateMedia({ media: "print" });
    await expect(page.getByRole("button", { name: "Filter anwenden" })).toBeHidden();
    await expect(page.getByRole("link", { name: /Zur Startseite/ })).toBeHidden();
    await expect(page.getByRole("region", { name: /Befunde je Datensatz und Prüfregel/ })).toBeVisible();
  });

  test("auf dem Handy wird die Matrix zur Liste", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/daten");
    await expect(page.getByRole("region", { name: /Befunde je Datensatz und Prüfregel/ })).toBeHidden();
    await expect(page.getByRole("link", { name: "Veraltet" })).toBeVisible();
  });
});

test.describe("Charts und Export je Chart (#93)", () => {
  const CHARTS = ["befunde-verlauf", "ampel-verlauf", "ampel-heute"];

  test("drei Charts auf der Seite, je mit Export als SVG und PNG", async ({ page }) => {
    await page.setViewportSize({ width: 1600, height: 1000 });
    await page.goto("/daten");
    await expect(page.getByRole("img", { name: /Ampel der Datensätze heute/ })).toBeVisible();
    await expect(page.getByRole("img", { name: /Befunde je Stufe/ })).toBeVisible();
    await expect(page.getByRole("img", { name: /Ampel der Datensätze im Verlauf/ })).toBeVisible();
    for (const name of CHARTS) {
      await expect(page.locator(`a[href="/daten/charts/${name}.svg"]`)).toHaveAttribute("download", "");
      await expect(page.locator(`a[href="/daten/charts/${name}.png"]`)).toBeVisible();
    }
    // Linkzweck aus dem Link allein erkennbar (WCAG 2.4.9)
    await expect(page.getByRole("link", { name: "Ampel der Datensätze heute Als PNG" })).toBeVisible();
  });

  for (const name of CHARTS) {
    test(`${name}: SVG mit Titel und Quelle, PNG als Bild`, async ({ request }) => {
      const svg = await request.get(`/daten/charts/${name}.svg`);
      expect(svg.status()).toBe(200);
      expect(svg.headers()["content-type"]).toContain("image/svg+xml");
      const body = await svg.text();
      expect(body).toContain("<title");
      expect(body).toContain("Quelle: rothenburg.digital/daten");
      expect(body).toMatch(/Stand \d{2}\.\d{2}\.\d{4}/);

      const png = await request.get(`/daten/charts/${name}.png`);
      expect(png.status()).toBe(200);
      expect(png.headers()["content-type"]).toBe("image/png");
      expect([...(await png.body()).subarray(0, 4)]).toEqual([0x89, 0x50, 0x4e, 0x47]);
    });
  }

  // #193: Im PNG fehlte der Text, ohne dass Status oder Dateityp es zeigten.
  // Das SVG gibt vor, wo jeder Text steht; dort muss auch das PNG welchen haben.
  for (const name of CHARTS) {
    test(`${name}: PNG enthält jeden Text an seiner Stelle`, async ({ page }) => {
      await page.goto("/daten");
      const labels = await page.evaluate(async (chart) => {
        const holder = document.createElement("div");
        holder.style.cssText = "position:absolute;left:0;top:0;width:864px";
        holder.innerHTML = await (await fetch(`/daten/charts/${chart}.svg`)).text();
        document.body.append(holder);
        await Promise.all([document.fonts.load("400 24px 'Atkinson Hyperlegible Next'"), document.fonts.load("700 24px 'Atkinson Hyperlegible Next'")]);
        const svg = holder.querySelector("svg")!;
        svg.style.maxWidth = "none";
        const origin = svg.getBoundingClientRect();

        const image = await createImageBitmap(await (await fetch(`/daten/charts/${chart}.png`)).blob());
        const canvas = new OffscreenCanvas(image.width, image.height);
        const context = canvas.getContext("2d")!;
        context.drawImage(image, 0, 0);

        return [...svg.querySelectorAll("text")].map((text) => {
          const box = text.getBoundingClientRect();
          // Browser runden die Buchstabenbreiten je nach System anders, das
          // summiert sich bei langen Zeilen.
          const tolerance = Math.max(5, Math.round(box.width * 0.02));
          const margin = tolerance + 1;
          const left = Math.round(box.left - origin.left) - margin;
          const top = Math.round(box.top - origin.top);
          const width = Math.round(box.width) + 2 * margin;
          const { data } = context.getImageData(left, top, width, Math.round(box.height));
          const columns: number[] = [];
          for (let i = 0; i < data.length; i += 4) {
            // Textfarbe #1a1a1a; die Farben der Flächen und Linien sind heller
            if (Math.max(data[i], data[i + 1], data[i + 2]) < 90) columns.push((i / 4) % width);
          }
          return {
            text: text.textContent,
            tolerance,
            // Abstand der äußersten Textpixel zum Rand des erwarteten Kastens
            gapLeft: columns.length ? Math.min(...columns) - margin : Infinity,
            gapRight: columns.length ? width - margin - 1 - Math.max(...columns) : Infinity,
          };
        });
      }, name);

      expect(labels.length).toBeGreaterThan(6);
      for (const { text, tolerance, gapLeft, gapRight } of labels) {
        expect(Math.abs(gapLeft), `linker Rand von „${text}“`).toBeLessThanOrEqual(tolerance);
        expect(Math.abs(gapRight), `rechter Rand von „${text}“`).toBeLessThanOrEqual(tolerance);
      }
    });
  }

  test("unbekannter Chart: 404", async ({ request }) => {
    expect((await request.get("/daten/charts/gibt-es-nicht.svg")).status()).toBe(404);
    expect((await request.get("/daten/charts/ampel-heute.gif")).status()).toBe(404);
  });

  test("im Druck ohne Export-Links", async ({ page }) => {
    await page.goto("/daten");
    await page.emulateMedia({ media: "print" });
    await expect(page.locator('a[href="/daten/charts/ampel-heute.svg"]')).toBeHidden();
    await expect(page.getByRole("img", { name: /Ampel der Datensätze heute/ })).toBeVisible();
  });
});
