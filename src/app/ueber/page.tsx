import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

import ExternalLink from "@/components/ExternalLink";
import PageShell, { PROSE } from "@/components/PageShell";
import { report } from "@/lib/opendata/reportFiles";
import { INITIATIVE, ROLE_DISCLAIMER, SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Über das Projekt – Rothenburg Digital",
  description:
    "Warum es rothenburg.digital gibt, wer dahintersteht, wie gearbeitet wird und wie Sie mitmachen können.",
};

// Der Footer hängt von der Umgebung ab (Teaser-Modus) — wie src/app/page.tsx.
export const dynamic = "force-dynamic";

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={`${id}-heading`} className={`flex ${PROSE} flex-col gap-2`}>
      <h2 id={`${id}-heading`} className="text-lg font-bold">
        {title}
      </h2>
      {children}
    </section>
  );
}

/**
 * Vorstellung des Projekts (#183). Der Text ist mit dem Betreiber abgestimmt:
 * Änderungen am Wortlaut erst als Entwurf zeigen.
 */
export default function UeberPage() {
  return (
    <PageShell
      title="Über das Projekt"
      intro={
        <>
          {SITE.name} kümmert sich um die offenen Daten von Rothenburg ob der Tauber: prüfen,
          aufbereiten, zurückgeben.
        </>
      }
    >
      <Section id="warum" title="Warum es das gibt">
        <p>
          Die Stadt stellt {report.datasets.length} Datensätze offen ins Netz, zum Beispiel zu
          Parkplätzen, Restaurants und Defibrillatoren. Nützlich sind sie nur, wenn die Angaben
          stimmen. Deshalb prüft {SITE.name} sie jede Woche und{" "}
          <Link href="/daten" className="underline">
            zeigt öffentlich
          </Link>
          , was passt und was noch fehlt.
        </p>
      </Section>

      <Section id="wer" title="Wer dahintersteht">
        <p>
          Ich bin {INITIATIVE.initiator}. Seit Herbst 2022 lebe und arbeite ich in Rothenburg und
          engagiere mich vor Ort. Mich interessiert, wie die Stadt digitaler wird, und dazu möchte
          ich mit Open-Source-Projekten beitragen. {SITE.name} habe ich gegründet, ich entwickle es
          und bezahle den Betrieb selbst.
        </p>
      </Section>

      <Section id="arbeitsweise" title="So wird gearbeitet">
        <ul className="flex list-disc flex-col gap-2 pl-5">
          <li>
            <strong>Offen:</strong> Der <ExternalLink href={SITE.repo}>Quellcode</ExternalLink> ist
            frei, die{" "}
            <ExternalLink href={SITE.file("src/lib/opendata/quality.ts")}>Prüfregeln</ExternalLink>{" "}
            kann jeder nachlesen.
          </li>
          <li>
            <strong>Für alle:</strong> Maßstab ist die strengste Stufe für Barrierefreiheit im Netz
            (WCAG AAA).
          </li>
          <li>
            <strong>Datensparsam:</strong> kein Tracking, der Server steht in Deutschland.
          </li>
          <li>
            <strong>Fair:</strong> Die Befunde beschreiben die Daten, nicht die Menschen, die sie
            pflegen.
          </li>
        </ul>
      </Section>

      <Section id="abgrenzung" title="Was es nicht ist">
        <p>{ROLE_DISCLAIMER}</p>
      </Section>

      <Section id="mitmachen" title="Mitmachen">
        <p>
          Sie haben einen Fehler entdeckt, eine Idee oder möchten mithelfen? Schreiben Sie an{" "}
          <a href={`mailto:${INITIATIVE.email}`} className="break-words underline">
            {INITIATIVE.email}
          </a>{" "}
          oder melden Sie es <ExternalLink href={SITE.newIssue}>auf GitHub</ExternalLink>. Meldungen
          auf GitHub sind öffentlich. Was läuft und was geplant ist, steht unter{" "}
          <Link href="/projekte" className="underline">
            Projekte
          </Link>
          .
        </p>
      </Section>
    </PageShell>
  );
}
