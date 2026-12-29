import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { HIDDEN_PATH, TEASER_PATH } from "@/lib/landing";
import { config, proxy } from "@/proxy";

afterEach(() => vi.unstubAllEnvs());

const rewriteTarget = (path: string) => {
  const target = proxy(new NextRequest(`https://example.org${path}`)).headers.get(
    "x-middleware-rewrite",
  );
  return target && new URL(target).pathname;
};

describe("proxy", () => {
  it("lässt ohne Teaser-Modus alles durch", () => {
    vi.stubEnv("LANDING_PAGE", "");
    expect(rewriteTarget("/")).toBeNull();
    expect(rewriteTarget("/daten")).toBeNull();
  });

  it("zeigt im Teaser-Modus den Teaser und verbirgt den Datenbereich", () => {
    vi.stubEnv("LANDING_PAGE", "teaser");
    expect(rewriteTarget("/")).toBe(TEASER_PATH);
    expect(rewriteTarget("/daten")).toBe(HIDDEN_PATH);
    expect(rewriteTarget("/daten/katalog.jsonld")).toBe(HIDDEN_PATH);
    expect(rewriteTarget("/parken")).toBe(HIDDEN_PATH);
    expect(rewriteTarget("/projekte")).toBe(HIDDEN_PATH);
    expect(rewriteTarget("/ueber")).toBe(HIDDEN_PATH);
  });

  it("hat keine Route unter dem Ziel für verborgene Seiten", () => {
    expect(existsSync(join(process.cwd(), "src/app", HIDDEN_PATH))).toBe(false);
  });

  // Damit eine neue Datenseite nicht unbemerkt auf Prod erscheint.
  it("erfasst jede Seite außer den bewusst offenen", () => {
    const open = ["api", "datenschutz", "kosten"];
    const pages = readdirSync(join(process.cwd(), "src/app"), { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && !open.includes(entry.name))
      .map((entry) => `/${entry.name}/:path*`);
    expect([...config.matcher].sort()).toEqual(["/", ...pages].sort());
  });
});
