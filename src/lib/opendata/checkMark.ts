import type { Severity, Traffic } from "@/lib/opendata/quality";

/**
 * Formen des Prüfquadrats (#192) auf einem Raster von 20 × 20, eine Quelle für
 * die Seiten (`CheckMark.tsx`) und die exportierbaren Charts (`charts.ts`).
 * Reine Füllpfade: So genügt je Zeichen eine Farbe, auch ohne CSS.
 */
export type CheckState = "ok" | Severity | "fehlt";

const FRAME = "M0 0H20V20H0ZM3 3V17H17V3Z";

export const CHECK_PATH: Record<CheckState, string> = {
  ok: "M0 0H20V20H0Z",
  warnung: "M0 0H20V20H0ZM3 3V10H17V3Z",
  fehler: `${FRAME}M4 2 18 16 16 18 2 4ZM16 2 18 4 4 18 2 16Z`,
  hinweis: `${FRAME}M7 7H13V13H7Z`,
  fehlt: FRAME,
};

export const TRAFFIC_STATE: Record<Traffic, CheckState> = {
  rot: "fehler",
  gelb: "warnung",
  gruen: "ok",
};
