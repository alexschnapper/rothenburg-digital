import Link from "next/link";

import Chat from "@/components/Chat";
import ExternalLink from "@/components/ExternalLink";
import PageShell, { PROSE } from "@/components/PageShell";
import { flags } from "@/lib/flags";
import { chatEnabled } from "@/lib/landing";
import { llmConfigOrNull } from "@/lib/llm/provider";
import { germanDate } from "@/lib/opendata/common";
import { chartData, report } from "@/lib/opendata/reportFiles";
import { INTRO, TAGLINE } from "@/lib/site";
import { WEBCAM_URL } from "@/lib/webcam";

// Ohne dynamische Request-APIs würde Next diese Seite zur Build-Zeit
// statisch vorrendern — dann bliebe der Anbieter-Hinweis (#18) nach einem
// reinen `LLM_PROVIDER`-Wechsel + Neustart (laut docs/DEPLOYMENT.md kein
// Rebuild nötig) auf dem alten Anbieter stehen, obwohl /api/chat längst den
// neuen benutzt. `force-dynamic` erzwingt Server-Rendering pro Anfrage.
export const dynamic = "force-dynamic";

/** Bereiche mit eigener Seite (#44), dazu die Webcam der Stadt (#71). */
const AREAS: { href: string; label: string; hint: string; external?: boolean }[] = [
  {
    href: "/parken",
    label: "Parken & E-Laden",
    hint: "Parkplätze und Ladesäulen auf einen Blick",
  },
  {
    href: "/essen-trinken",
    label: "Essen & Trinken",
    hint: "Restaurants und Cafés – wer gerade geöffnet hat",
  },
  {
    href: "/einkaufen",
    label: "Einkaufen",
    hint: "Geschäfte, Souvenirs und Regionales",
  },
  {
    href: "/sehenswuerdigkeiten",
    label: "Sehenswürdigkeiten",
    hint: "Türme, Tore, Plätze und Museen",
  },
  {
    href: "/notfall-hitze",
    label: "Notfall & Hitze",
    hint: "Defibrillatoren, Trinkbrunnen, kühle Orte",
  },
  {
    href: WEBCAM_URL,
    label: "Webcam Marktplatz",
    hint: "Aktuelles Bild der Stadt, auf rothenburg.de",
    external: true,
  },
];

/**
 * Die Datenqualität steht vorn und größer als die übrigen Bereiche (#163):
 * Die Prüfung ist der Kern des Projekts. Die Zahlen kommen aus dem
 * eingecheckten Bericht (#80), also ohne Live-Abruf. Die ganze Fläche ist
 * anklickbar (`after:inset-0`), vorgelesen wird als Link nur die Überschrift.
 */
function QualityLead() {
  const { today, date } = chartData();
  const counts = [
    { count: today.rot, label: "mit Fehlern" },
    { count: today.gelb, label: "mit Warnungen" },
    { count: today.gruen, label: "in Ordnung" },
  ];
  return (
    <div className="relative flex flex-col gap-4 rounded-card border-2 border-[color:var(--color-brand-text)] bg-[color:var(--color-muted)] p-card sm:p-6">
      <h3 className="text-xl font-extrabold sm:text-2xl">
        <Link
          href="/daten"
          className="underline decoration-2 underline-offset-4 after:absolute after:inset-0 hover:text-brand"
        >
          Datenqualität
        </Link>
      </h3>
      <p className="text-sm sm:text-base">
        Wie gut sind die offenen Daten? Jede Woche werden alle{" "}
        {report.datasets.length} Datensätze der Stadt automatisch geprüft.
      </p>
      <ul className="flex flex-wrap gap-x-5 gap-y-3 sm:gap-x-8">
        {counts.map(({ count, label }) => (
          <li key={label} className="flex flex-col">
            <span className="text-3xl font-extrabold text-brand">{count}</span>{" "}
            <span className="text-sm">{label}</span>
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted">Stand: {germanDate(date)}</p>
    </div>
  );
}

/** Zeile zu einem Bereich: Name und Erklärung, durch Linien getrennt wie im Teaser (#163). */
function AreaRow({ href, label, hint, external }: (typeof AREAS)[number]) {
  const className =
    "group grid gap-x-6 px-2 py-3 hover:bg-[color:var(--color-muted)] sm:grid-cols-[13rem_minmax(0,1fr)] sm:items-baseline";
  const content = (
    <>
      <span className="text-sm font-bold underline underline-offset-4 group-hover:text-brand sm:text-base">
        {label}
      </span>{" "}
      <span className="text-sm text-muted">{hint}</span>
    </>
  );
  return (
    <li className="border-b border-[color:var(--color-border)]">
      {external ? (
        <ExternalLink href={href} className={className}>
          {content}
        </ExternalLink>
      ) : (
        <Link href={href} className={className}>
          {content}
        </Link>
      )}
    </li>
  );
}

/**
 * Dauerhaft sichtbarer Datenschutz- und Verlässlichkeitshinweis (#18).
 *
 * Bewusst kein wegklickbares Banner — die Aussage muss bei jedem Besuch
 * stehen, nicht nur einmal. Direkt vor dem Chat, damit sie im Screenreader
 * vor dem Eingabefeld erreichbar ist.
 */
function PrivacyNotice({
  provider,
}: {
  provider: { label: string; dataRegion: string } | null;
}) {
  return (
    <p className="rounded-card border border-[color:var(--color-border)] border-l-4 border-l-brand bg-[color:var(--color-muted)] px-card py-stack text-sm">
      {provider ? (
        <>
          Ihre Eingaben werden zur Beantwortung an {provider.label} übermittelt
          (Verarbeitungsort: {provider.dataRegion}).{" "}
        </>
      ) : (
        "Ihre Eingaben werden zur Beantwortung an einen externen KI-Anbieter übermittelt. "
      )}
      Geben Sie <strong>keine personenbezogenen Daten</strong> ein (z.&nbsp;B.
      Namen, Adresse, Gesundheitsangaben). Antworten können Fehler enthalten
      – verbindlich ist die Auskunft der Stadt.{" "}
      <Link href="/datenschutz" className="whitespace-nowrap font-medium underline">
        Mehr zum Datenschutz
      </Link>
      .
    </p>
  );
}

export default function HomePage() {
  return (
    <PageShell
      header={
        <header className={`flex ${PROSE} flex-col gap-4`}>
          <div className="flex items-center gap-4">
            {/* Statisches lokales SVG-Logo — next/image würde hier
                `images.dangerouslyAllowSVG` in next.config voraussetzen. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/rothenburg_digital.svg"
              alt="Rothenburg.digital Wappen-Logo mit Stadttor und Signalpunkt"
              width={56}
              height={56}
              className="h-14 w-14 shrink-0 rounded-card"
            />
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-brand">
                In Entwicklung &bull; Frühjahr 2027
              </p>
              <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                Rothenburg Digital
              </h1>
            </div>
          </div>
          <p className="text-base font-bold text-brand sm:text-lg">{TAGLINE}</p>
          <p className="text-sm text-muted sm:text-base">
            {INTRO}{" "}
            <Link href="/ueber" className="underline">
              Mehr über das Projekt
            </Link>
          </p>
        </header>
      }
      footer={
        <p className="text-muted">
          Aktive Module:{" "}
          {Object.entries(flags)
            .filter(([, enabled]) => enabled)
            .map(([name]) => name)
            .join(", ") || "nur Basis-Chat"}
        </p>
      }
    >
      <section aria-labelledby="daten-heading" className="flex flex-col gap-3">
        <h2 id="daten-heading" className="text-lg font-bold">
          Offene Daten der Stadt
        </h2>
        {/* Datenqualität (#80) zuerst, daneben bzw. darunter die Seiten für den Alltag. */}
        <nav
          aria-label="Offene Daten"
          className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-10"
        >
          <QualityLead />
          <ul className="border-t border-[color:var(--color-border)]">
            {AREAS.map((area) => (
              <AreaRow key={area.href} {...area} />
            ))}
          </ul>
        </nav>
        <p className="text-sm">
          Was sonst noch läuft und was geplant ist:{" "}
          <Link href="/projekte" className="font-medium underline">
            Alle Projekte
          </Link>
        </p>
      </section>

      {/* Abgeschaltet (CHAT_DISABLED oder Teaser-Modus, #109): kein Chat, kein
          Hinweis darauf. `/api/chat` antwortet dann ohnehin mit 503. */}
      {chatEnabled() && (
        <>
          {/* Der Chat ist Demonstrator, nicht Hauptsache (#82): eingeklappt, damit
              die Datenseiten vorn stehen. Natives <details> statt eigenem Knopf:
              ohne JavaScript bedienbar, Screenreader melden auf- und zugeklappt
              von selbst. Zugeklappt bleibt der Chat im DOM, der Verlauf geht
              also nicht verloren. */}
          <details
            id="chat"
            className="group max-w-3xl rounded-card border border-[color:var(--color-border)] open:border-brand"
          >
            <summary className="flex cursor-pointer list-none items-center gap-3 rounded-card px-card py-stack hover:bg-[color:var(--color-muted)] [&::-webkit-details-marker]:hidden">
              <span className="flex flex-1 flex-col">
                <span className="text-sm font-bold sm:text-base">
                  Demonstrator: Fragen an die offenen Daten
                </span>
                <span className="text-xs text-muted sm:text-sm">
                  Ein KI-Chat zeigt, wie sich geprüfte Daten verständlich abfragen
                  lassen – mit Quelle zu jeder Angabe.
                </span>
              </span>
              <span
                aria-hidden="true"
                className="text-lg transition-transform group-open:rotate-180"
              >
                ▾
              </span>
            </summary>
            <div className="flex flex-col gap-4 px-4 pb-4">
              <PrivacyNotice provider={llmConfigOrNull()} />
              <Chat />
            </div>
          </details>
        </>
      )}
    </PageShell>
  );
}
