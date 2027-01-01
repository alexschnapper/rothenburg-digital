import Link from "next/link";

import Logo from "@/components/Logo";
import ReportLink from "@/components/ReportLink";
import type { HttpStatusInfo } from "@/lib/httpStatus";

const WAYS = [
  { href: "/", label: "Zur Startseite" },
  { href: "/parken", label: "Parken & E-Laden" },
  { href: "/essen-trinken", label: "Essen & Trinken" },
];

/**
 * Gemeinsamer Aufbau aller Fehlerseiten (Issue #54): Code groß, deutsche
 * Bezeichnung, Erklärung in einfacher Sprache, Wege zurück.
 *
 * Ohne Server-Importe, damit auch `error.tsx` (Client Component) sie nutzen
 * kann. Was je Seite dazukommt — Fakt des Tages, „Erneut versuchen" — kommt
 * über `children`.
 */
export default function StatusView({
  status,
  reference,
  children,
}: {
  status: HttpStatusInfo;
  /** Fehlerkennung für die Meldung, z. B. der `digest` von Next */
  reference?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mx-auto flex min-h-screen max-w-2xl flex-col gap-6 px-4 py-8">
      <main id="main-content" className="flex flex-1 flex-col gap-6">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Logo />
          <p className="min-w-0 flex-[1_1_9rem] font-display text-2xl font-bold">
            Rothenburg Digital
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <p
            className="font-display text-7xl font-bold leading-none sm:text-8xl"
            aria-hidden="true"
          >
            {status.code}
          </p>
          <h1 className="text-4xl">
            <span className="sr-only">Fehler {status.code}: </span>
            {status.name}
          </h1>
          <p className="text-base text-muted">{status.explanation}</p>
        </div>

        {children}

        <nav aria-label="Weiter">
          <ul className="grid grid-cols-1 gap-2">
            {/* Nicht „… und zum Chat": Auf Prod zeigt `/` die Teaser-Seite. */}
            {WAYS.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="sign block py-3 pl-4 pr-12 font-display text-xl font-bold hover:underline sm:text-2xl"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <p className="text-sm">
          {status.code === 404
            ? "Sie sind über einen Link hier gelandet, der nicht funktioniert? "
            : "Der Fehler geht nicht weg? "}
          <ReportLink code={status.code} reference={reference} />
          <span className="text-muted">
            {" "}
            – mit GitHub-Konto. Die Meldung ist öffentlich, Fehlercode und Seite
            sind schon eingetragen.
          </span>
        </p>
      </main>

      <footer className="border-t border-[color:var(--color-border)] pt-4 text-xs text-muted sm:text-sm">
        Fehlercode {status.code} ({status.name}) ·{" "}
        <a
          href="https://de.wikipedia.org/wiki/HTTP-Statuscode"
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
        >
          Was bedeuten HTTP-Statuscodes?
          <span className="sr-only"> (öffnet in neuem Tab)</span>
        </a>
      </footer>
    </div>
  );
}
