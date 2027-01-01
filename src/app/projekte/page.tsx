import type { Metadata } from "next";
import Link from "next/link";

import ExternalLink from "@/components/ExternalLink";
import PageShell, { CARD_GRID } from "@/components/PageShell";
import { chatEnabled } from "@/lib/landing";
import { issueUrl, projectsByStatus, type Project } from "@/lib/projects";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Projekte – Rothenburg Digital",
  description: "Was unter dem Dach von rothenburg.digital läuft, was geplant ist und welche Ideen es gibt.",
};

// Ob der Chat an ist, entscheidet die Umgebung zur Laufzeit (#109) — siehe
// Begründung in src/app/page.tsx.
export const dynamic = "force-dynamic";

function ProjectCard({ project }: { project: Project }) {
  const links = project.links ?? [];
  return (
    <li className="flex flex-col gap-2 rounded-card border border-[color:var(--color-border)] bg-[color:var(--color-muted)] p-card">
      <h3 className="text-base font-bold leading-tight">{project.name}</h3>
      <p className="text-sm">{project.summary}</p>
      {(links.length > 0 || project.repo || project.issue) && (
        <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          {links.map(({ label, href }) =>
            href.startsWith("/") ? (
              <Link key={href} href={href} className="min-w-0 underline">
                {label}
              </Link>
            ) : (
              <ExternalLink key={href} href={href}>
                {label}
              </ExternalLink>
            ),
          )}
          {project.repo && (
            <ExternalLink href={project.repo}>
              Quellcode<span className="sr-only"> zu {project.name}</span>
            </ExternalLink>
          )}
          {project.issue && (
            <ExternalLink href={issueUrl(project.issue)}>
              Planung auf GitHub<span className="sr-only"> zu {project.name}</span>
            </ExternalLink>
          )}
        </p>
      )}
    </li>
  );
}

/** Übersicht der Projekte, nach Status gruppiert (#162). */
export default function ProjektePage() {
  return (
    <PageShell
      title="Projekte"
      intro={
        <>
          Aus {SITE.name} entstehen einzelne Projekte rund um offene Daten in Rothenburg. Manche
          laufen schon, andere sind geplant oder bisher nur eine Idee.
        </>
      }
    >
      {projectsByStatus({ chat: chatEnabled() }).map((group) => (
        <section key={group.id} aria-labelledby={`${group.id}-heading`} className="flex flex-col gap-3">
          <div>
            <h2 id={`${group.id}-heading`} className="text-lg font-bold">
              {group.label}
            </h2>
            <p className="text-sm text-muted">{group.hint}</p>
          </div>
          <ul className={CARD_GRID}>
            {group.projects.map((project) => (
              <ProjectCard key={project.slug} project={project} />
            ))}
          </ul>
        </section>
      ))}

      <section aria-labelledby="eigene-idee-heading" className="flex max-w-3xl flex-col gap-2 text-sm">
        <h2 id="eigene-idee-heading" className="text-base font-bold">
          Eigene Idee?
        </h2>
        <p>
          Vorschläge sind willkommen, am einfachsten als{" "}
          <ExternalLink href={SITE.newIssue}>Beitrag auf GitHub</ExternalLink>. Wie aus einer Idee
          ein Projekt wird und wann es eigenständig werden kann, steht in den{" "}
          <ExternalLink href={SITE.file("docs/PROJEKTE.md")}>Regeln für Projekte</ExternalLink>.
        </p>
      </section>
    </PageShell>
  );
}
