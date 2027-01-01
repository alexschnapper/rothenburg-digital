import CheckMark from "@/components/CheckMark";
import { TRAFFIC_STATE } from "@/lib/opendata/checkMark";
import type { Traffic } from "@/lib/opendata/quality";

/** Wort zur Ampel; das Zeichen dazu ist das Prüfquadrat (#192). */
export const TRAFFIC: Record<Traffic, { label: string }> = {
  rot: { label: "Fehler" },
  gelb: { label: "Warnung" },
  gruen: { label: "In Ordnung" },
};

export function StatusBadge({ status }: { status: Traffic }) {
  return (
    <span className="inline-flex w-fit items-center gap-2 text-sm font-bold">
      <CheckMark state={TRAFFIC_STATE[status]} />
      {TRAFFIC[status].label}
    </span>
  );
}
