import { CHECK_PATH, type CheckState } from "@/lib/opendata/checkMark";

/**
 * Das Prüfquadrat (#192): zeigt auf jeder Seite, was die Prüfung ergeben hat.
 * Voll = in Ordnung, halb = Warnung, Kreuz = Fehler, Punkt = Hinweis, leer =
 * Angabe fehlt. Nur Form, keine Farbe; daneben steht immer das Wort, deshalb
 * ist das Zeichen selbst für Screenreader ausgeblendet.
 */
export default function CheckMark({
  state,
  className = "h-[1.1em] w-[1.1em]",
}: {
  state: CheckState;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className={`shrink-0 ${className}`}>
      <path d={CHECK_PATH[state]} fill="currentColor" />
    </svg>
  );
}

/** Fehlende Angabe: leeres Quadrat und Text. */
export function Missing({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-start gap-2">
      <CheckMark state="fehlt" className="mt-[0.2em] h-[1.1em] w-[1.1em]" />
      <span className="min-w-0">{children}</span>
    </span>
  );
}
