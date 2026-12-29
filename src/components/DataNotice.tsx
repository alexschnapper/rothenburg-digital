import ExternalLink from "@/components/ExternalLink";

/**
 * Hinweis, wenn Daten fehlen (#163): Abruf gescheitert, ganz oder in Teilen,
 * oder ein leerer Datensatz. Einmal zentral, damit alle Themenseiten gleich
 * klingen und keine ohne Erklärung leer bleibt.
 */
export default function DataNotice({ children }: { children: React.ReactNode }) {
  return (
    <p
      role="status"
      className="max-w-3xl rounded-card border border-[color:var(--color-border)] border-l-4 border-l-brand bg-[color:var(--color-muted)] px-card py-stack text-sm"
    >
      {children}
    </p>
  );
}

/** Ausfall, mit Verweis auf eine Seite, die weiterhilft. */
export function DataUnavailable({
  what = "Die Daten",
  site = "rothenburg-tourismus.de",
}: {
  what?: string;
  site?: "rothenburg-tourismus.de" | "rothenburg.de";
}) {
  return (
    <DataNotice>
      {what} sind gerade nicht abrufbar. Bitte versuchen Sie es später noch
      einmal oder informieren Sie sich auf{" "}
      <ExternalLink href={`https://www.${site}`}>{site}</ExternalLink>.
    </DataNotice>
  );
}
