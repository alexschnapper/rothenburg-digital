import { statusText, type OpenStatus } from "@/lib/opendata/openingHours";

/** Reihenfolge: erst geöffnet, dann „öffnet heute noch", dann der Rest. */
const ORDER: Record<OpenStatus["state"] | "unknown", number> = {
  open: 0,
  "opens-later": 1,
  holiday: 2,
  "closed-today": 3,
  unknown: 4,
};

/** Für `sort()`: Einträge nach Öffnungsstatus, bei Gleichstand unverändert. */
export const byOpenStatus = (
  a: { status: OpenStatus | null },
  b: { status: OpenStatus | null },
): number => ORDER[a.status?.state ?? "unknown"] - ORDER[b.status?.state ?? "unknown"];

/** Etikett „Jetzt geöffnet …" auf den Karten von /essen-trinken und /einkaufen. */
export default function StatusBadge({ status }: { status: OpenStatus | null }) {
  const open = status?.state === "open";
  const label = status
    ? statusText(status).replace(/^jetzt /, "Jetzt ").replace(/^heute /, "Heute ")
    : "Öffnungszeiten nicht angegeben";
  return (
    <p
      className={`w-fit rounded-control border px-3 py-0.5 text-xs font-semibold ${
        open
          ? "border-[color:var(--color-fg)] bg-[color:var(--color-fg)] text-[color:var(--color-bg)]"
          : "border-[color:var(--color-border)]"
      }`}
    >
      {label}
    </p>
  );
}
