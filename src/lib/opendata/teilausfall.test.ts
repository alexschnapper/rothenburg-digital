import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { clearDatasetCache } from "@/lib/opendata/bydata";
import { emergencyPlaces, emergencyPromptData, loadEmergencyData } from "@/lib/opendata/emergency";
import { loadFeed } from "@/lib/opendata/feeds";
import { loadParkingData, parkingPlaces, parkingPromptData } from "@/lib/opendata/parking";

/** Fällt ein Datensatz aus, bleibt der andere sichtbar (#163). */

let dir: string;
const write = (id: string, items: unknown[]) =>
  writeFileSync(join(dir, `skg-venus-${id}.json`), JSON.stringify(items));
const item = (id: string, name: string) => ({ id, name, lat: 49.377, lon: 10.179 });

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "teilausfall-"));
  vi.stubEnv("OPENDATA_FIXTURE_DIR", dir);
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
  clearDatasetCache();
});

afterEach(() => {
  rmSync(dir, { recursive: true });
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  clearDatasetCache();
});

describe("Teilausfall", () => {
  it("zeigt Defibrillatoren, auch wenn die Hitzeorte fehlen", async () => {
    write("defibrillatoren", [item("d1", "Defibrillator Rathaus")]);
    const data = await loadEmergencyData();
    expect(data?.defibrillators).toHaveLength(1);
    expect(data?.missing).toBe("heat");
    expect(emergencyPromptData(data!)).toMatch(/Hitzeorte.*\n- gerade nicht abrufbar/);
    expect(await loadFeed("notfall-hitze")).toBeNull();
  });

  it("ordnet Hitzeorte der richtigen Quelle zu, wenn die Defibrillatoren fehlen", async () => {
    write("hitzeorte", [item("h1", "Trinkbrunnen Marktplatz")]);
    const data = await loadEmergencyData();
    expect(data?.missing).toBe("defibrillators");
    expect(emergencyPlaces(data!)[0].source.url).toContain("skg-venus-hitzeorte");
    expect(emergencyPromptData(data!)).toMatch(/\(AED\):\n- gerade nicht abrufbar/);
  });

  it("zeigt Parkplätze, auch wenn die Ladesäulen fehlen, und umgekehrt", async () => {
    write("parkplaetze", [item("p1", "Parkplatz P1")]);
    const parking = await loadParkingData();
    expect(parking?.parking).toHaveLength(1);
    expect(parking?.missing).toBe("charging");
    expect(await loadFeed("parken")).toBeNull();

    clearDatasetCache();
    rmSync(join(dir, "skg-venus-parkplaetze.json"));
    write("e-ladesaeulen", [item("e1", "Ladesäule Bahnhof")]);
    const charging = await loadParkingData();
    expect(charging?.missing).toBe("parking");
    expect(parkingPlaces(charging!)[0].source.url).toContain("skg-venus-e-ladesaeulen");
    expect(parkingPromptData(charging!)).toMatch(/stellplätze:\n- gerade nicht abrufbar/);
  });

  it("unterscheidet leere Datensätze von einem Ausfall", async () => {
    write("defibrillatoren", []);
    write("hitzeorte", []);
    const data = await loadEmergencyData();
    expect(data?.missing).toBeUndefined();
    expect(emergencyPromptData(data!)).not.toContain("nicht abrufbar");
    expect(await loadFeed("notfall-hitze")).not.toBeNull();
  });

  it("gibt null zurück, wenn beide fehlen", async () => {
    expect(await loadEmergencyData()).toBeNull();
    expect(await loadParkingData()).toBeNull();
  });
});
