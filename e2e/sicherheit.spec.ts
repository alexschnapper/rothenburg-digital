import { expect, test } from "@playwright/test";

/** Schutz-Header aus `next.config.mjs` (#15, #163), auf Seiten, Feeds, API und Dateien aus `public`. */
for (const path of ["/", "/daten", "/daten/befunde.csv", "/daten/termine.geojson", "/api/admin/usage", "/teaser.html"]) {
  test(`${path} liefert die Schutz-Header`, async ({ request }) => {
    const headers = (await request.get(path)).headers();
    expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(headers["content-security-policy"]).toContain("base-uri 'self'");
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(headers["permissions-policy"]).toContain("camera=()");
    expect(headers["x-powered-by"]).toBeUndefined();
  });
}
