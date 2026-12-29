import { expect, test } from "@playwright/test";

test.describe("Über das Projekt (#183)", () => {
  test("erreichbar über Startseite und Footer", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByRole("contentinfo").getByRole("link", { name: "Über das Projekt" }),
    ).toHaveAttribute("href", "/ueber");
    await page.getByRole("link", { name: "Mehr über das Projekt" }).click();
    await expect(page).toHaveURL(/\/ueber$/);
    await expect(page.getByRole("heading", { level: 1, name: "Über das Projekt" })).toBeVisible();
  });

  test("nennt beide Kontaktwege", async ({ page }) => {
    await page.goto("/ueber");
    const contact = page.getByRole("region", { name: "Mitmachen" });
    await expect(contact.getByRole("link", { name: /@/ })).toHaveAttribute("href", /^mailto:/);
    await expect(contact.getByRole("link", { name: /auf GitHub/ })).toHaveAttribute("href", /\/issues\/new$/);
  });
});
