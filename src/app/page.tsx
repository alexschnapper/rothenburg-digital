import Link from "next/link";

import Chat from "@/components/Chat";
import CheckMark from "@/components/CheckMark";
import ExternalLink from "@/components/ExternalLink";
import Logo from "@/components/Logo";
import PageShell, { PROSE } from "@/components/PageShell";
import { flags } from "@/lib/flags";
import { chatEnabled } from "@/lib/landing";
import { llmConfigOrNull } from "@/lib/llm/provider";
import { TRAFFIC_STATE } from "@/lib/opendata/checkMark";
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

/** Bereiche mit eigener Seite (#44). */
const AREAS: { href: string; label: string; hint: string }[] = [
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
];

/**
 * Die Prüfung als Reihe von Quadraten (#192), je Datensatz eines. Die Zahlen
 * kommen aus dem eingecheckten Bericht (#80), also ohne Live-Abruf.
 */
function QualityLead() {
  const { today, date } = chartData();
  const counts = [
    { status: "rot", label: "mit Fehlern" },
    { status: "gelb", label: "mit Warnungen" },
    { status: "gruen", label: "in Ordnung" },
  ] as const;
  return (
    <div className="flex flex-col gap-4 border-t-8 border-[color:var(--color-fg)] pt-5">
      <h3 className="text-2xl sm:text-3xl">
        <Link href="/daten" className="underline decoration-2 underline-offset-4 hover:text-brand">
          Datenqualität
        </Link>
      </h3>
      <p className="text-sm sm:text-base">
        Wie gut sind die offenen Daten? Jede Woche werden alle{" "}
        {report.datasets.length} Datensätze der Stadt automatisch geprüft.
      </p>
      <div aria-hidden="true" className="grid grid-cols-9 gap-2 sm:[grid-template-columns:repeat(18,minmax(0,1fr))]">
        {counts.flatMap(({ status }) =>
          report.datasets
            .filter((dataset) => dataset.status === status)
            .map((dataset) => (
              <CheckMark key={dataset.id} state={TRAFFIC_STATE[status]} className="h-auto w-full max-w-16" />
            )),
        )}
      </div>
      <ul className="flex flex-wrap gap-x-10 gap-y-2">
        {counts.map(({ status, label }) => (
          <li key={status} className="flex items-center gap-2">
            <CheckMark state={TRAFFIC_STATE[status]} />
            <span className="font-display text-3xl font-bold">{today[status]}</span>{" "}
            <span className="text-sm">{label}</span>
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted">Stand: {germanDate(date)}</p>
    </div>
  );
}

/** Schild zu einem Bereich (#192): Name groß, Erklärung daneben bzw. darunter. */
function AreaSign({ href, label, hint }: (typeof AREAS)[number]) {
  return (
    <li className="min-w-0">
      <Link
        href={href}
        className="sign group flex flex-wrap items-baseline justify-between gap-x-6 py-3 pl-4 pr-12 sm:py-4 sm:pl-6 sm:pr-14"
      >
        <span className="min-w-0 font-display text-2xl font-bold [overflow-wrap:anywhere] group-hover:underline sm:text-3xl">
          {label}
        </span>{" "}
        <span className="min-w-0 text-sm">{hint}</span>
      </Link>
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
    <p className="rounded-card bg-[color:var(--color-muted)] px-card py-stack text-sm">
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
      <Link href="/datenschutz" className="font-medium underline">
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
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Logo />
            {/* Bei großer Schrift unter dem Logo statt daneben */}
            <div className="min-w-0 flex-[1_1_9rem]">
              <p className="text-sm text-muted">
                In Entwicklung &bull; Frühjahr 2027
              </p>
              <h1 className="text-4xl">
                Rothenburg Digital
              </h1>
            </div>
          </div>
          <p className="text-base font-bold sm:text-lg">{TAGLINE}</p>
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
        <h2 id="daten-heading" className="text-2xl">
          Offene Daten der Stadt
        </h2>
        {/* Alltag zuerst, dann die Prüfung als Beleg (#192). */}
        <nav
          aria-label="Offene Daten"
          className="flex flex-col gap-section"
        >
          <div className="flex flex-col gap-3">
            <ul className="grid max-w-5xl grid-cols-1 gap-2">
              {AREAS.map((area) => (
                <AreaSign key={area.href} {...area} />
              ))}
            </ul>
            <p className="text-sm">
              Außerdem:{" "}
              <ExternalLink href={WEBCAM_URL}>Webcam Marktplatz auf rothenburg.de</ExternalLink>
            </p>
          </div>
          <QualityLead />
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
            className="group max-w-3xl rounded-card border border-[color:var(--color-border)] open:border-[color:var(--color-border-strong)]"
          >
            <summary className="flex cursor-pointer list-none items-center gap-3 rounded-card px-card py-stack hover:bg-[color:var(--color-muted)] [&::-webkit-details-marker]:hidden">
              <span className="flex min-w-0 flex-1 flex-col">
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
