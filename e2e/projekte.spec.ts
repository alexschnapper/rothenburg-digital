import { expect, test } from "@playwright/test";

test.describe("Projekte (#162)", () => {
  test("erreichbar über Startseite und Footer", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("contentinfo").getByRole("link", { name: "Projekte" })).toHaveAttribute(
      "href",
      "/projekte",
    );
    await page.getByRole("main").getByRole("link", { name: "Alle Projekte" }).click();
    await expect(page).toHaveURL(/\/projekte$/);
    await expect(page.getByRole("heading", { level: 1, name: "Projekte" })).toBeVisible();
  });

  test("zeigt den Status als Überschrift", async ({ page }) => {
    await page.goto("/projekte");
    for (const name of ["Läuft", "Demonstrator", "Geplant für 2027", "Ideen"]) {
      await expect(page.getByRole("heading", { level: 2, name, exact: true })).toBeVisible();
    }
    const running = page.getByRole("region", { name: "Läuft" });
    await expect(running.getByRole("link", { name: "Zum Bericht" })).toHaveAttribute("href", "/daten");
    // Eigenständiges Projekt: Seite und Quellcode außerhalb dieses Repos
    const ideas = page.getByRole("region", { name: "Ideen" });
    await expect(ideas.getByRole("link", { name: /Quellcode zu Stadtrat verständlich/ })).toHaveAttribute(
      "href",
      "https://github.com/alexschnapper/rothenburg-stadtrat",
    );
  });
});
