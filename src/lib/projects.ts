import { SITE } from "@/lib/site";

/**
 * Projekte unter dem Dach rothenburg.digital (#162), einzige Quelle für die
 * Seite `/projekte`. Wann ein Projekt Unterseite bleibt und wann es
 * eigenständig wird, steht in `docs/PROJEKTE.md`.
 *
 * Neues Projekt: Eintrag mit Status `idee` und Issue. Ändert sich der Stand,
 * hier den Status anpassen.
 */

export const PROJECT_STATUSES = [
  {
    id: "laeuft",
    label: "Läuft",
    hint: "Fertig und nutzbar, wird laufend gepflegt.",
  },
  {
    id: "demonstrator",
    label: "Demonstrator",
    hint: "Zeigt, was mit den Daten möglich ist. Kein eigenständiges Angebot.",
  },
  {
    id: "pilot",
    label: "Geplant für 2027",
    hint: "Als Pilot vorgesehen, aber noch nicht umgesetzt.",
  },
  {
    id: "idee",
    label: "Ideen",
    hint: "Noch offen, wie es damit weitergeht. Manches lässt sich schon ausprobieren.",
  },
] as const;

export type ProjectStatus = (typeof PROJECT_STATUSES)[number]["id"];

export type ProjectLink = {
  label: string;
  /** Eigene Seite (`/parken`) oder volle Adresse eines eigenständigen Projekts */
  href: string;
};

export type Project = {
  slug: string;
  name: string;
  summary: string;
  status: ProjectStatus;
  links?: ProjectLink[];
  /** Nummer des Issues, in dem das Projekt geplant wird */
  issue?: number;
  /** Eigenes Repo, sobald das Projekt eigenständig ist */
  repo?: string;
};

export const CHAT_PROJECT = "chat";

export const PROJECTS: Project[] = [
  {
    slug: "datenqualitaet",
    name: "Datenqualität",
    summary:
      "Prüft jede Woche alle offenen Datensätze der Stadt: Sind sie vollständig, aktuell und stimmig?",
    status: "laeuft",
    links: [{ label: "Zum Bericht", href: "/daten" }],
  },
  {
    slug: "daten-im-alltag",
    name: "Offene Daten im Alltag",
    summary: "Macht aus den Datensätzen der Stadt Seiten, die man unterwegs nutzen kann.",
    status: "laeuft",
    links: [
      { label: "Parken & E-Laden", href: "/parken" },
      { label: "Essen & Trinken", href: "/essen-trinken" },
      { label: "Einkaufen", href: "/einkaufen" },
      { label: "Sehenswürdigkeiten", href: "/sehenswuerdigkeiten" },
      { label: "Notfall & Hitze", href: "/notfall-hitze" },
    ],
  },
  {
    slug: "daten-zum-weiterverwenden",
    name: "Daten zum Weiterverwenden",
    summary:
      "Gibt die aufbereiteten Daten in offenen Formaten zurück, als Kartendaten, Kalender und Katalog.",
    status: "laeuft",
    links: [{ label: "Zu den Downloads", href: "/daten#feeds" }],
  },
  {
    slug: CHAT_PROJECT,
    name: "Fragen an die offenen Daten",
    summary: "Ein KI-Chat beantwortet Fragen aus den geprüften Daten und nennt zu jeder Angabe die Quelle.",
    status: "demonstrator",
    links: [
      { label: "Zum Chat", href: "/#chat" },
      { label: "Was der Chat kostet", href: "/kosten" },
    ],
  },
  {
    slug: "lorawan",
    name: "Offenes Funknetz für Sensoren",
    summary:
      "Ein LoRaWAN-Netz über The Things Network, in das auch Bürger, Schulen und Betriebe eigene Sensoren einbinden können. Grundlage für mehrere der Piloten.",
    status: "pilot",
    issue: 73,
  },
  {
    slug: "baeume",
    name: "Bodenfeuchte an Stadtbäumen",
    summary: "Sensoren an jungen Bäumen zeigen, wann sie Wasser brauchen.",
    status: "pilot",
    issue: 73,
  },
  {
    slug: "mikroklima",
    name: "Hitze in der Altstadt",
    summary:
      "Vergleicht die Temperaturen in den engen Gassen mit kühleren Orten wie Burggarten und Taubertal.",
    status: "pilot",
    issue: 73,
  },
  {
    slug: "parkraum",
    name: "Freie Parkplätze erkennen",
    summary:
      "Testet auf wenigen Stellplätzen vor der Stadtmauer, ob sich die Belegung zuverlässig messen lässt, ohne Kennzeichen zu speichern.",
    status: "pilot",
    issue: 73,
  },
  {
    slug: "luftqualitaet",
    name: "Luftqualität",
    summary: "Zeigt amtliche Messwerte, später ergänzt um einen Sensor vor Ort.",
    status: "pilot",
    issue: 5,
  },
  {
    slug: "stadtrat",
    name: "Stadtrat verständlich",
    summary:
      "Sitzplan, Sitzungen und Haushalt des Stadtrats, aufbereitet aus öffentlichen Unterlagen. Ein eigenständiges Testprojekt in Entwicklung.",
    status: "idee",
    links: [{ label: "Zur Testseite", href: "https://alexschnapper.github.io/rothenburg-stadtrat/" }],
    repo: "https://github.com/alexschnapper/rothenburg-stadtrat",
  },
  {
    slug: "schattenrouten",
    name: "Wege in Sonne oder Schatten",
    summary: "Fußwege durch die Stadt, je nach Tageszeit möglichst schattig oder sonnig.",
    status: "idee",
    issue: 159,
  },
  {
    slug: "ratsinformationen",
    name: "Ratsinformationen",
    summary: "Sitzungen und Beschlüsse des Stadtrats als offene Daten, sofern es einen offiziellen Zugang gibt.",
    status: "idee",
    issue: 30,
  },
  {
    slug: "termine",
    name: "Termine von Partnerseiten",
    summary: "Veranstaltungen aus mehreren Quellen in einem offenen Kalender, mit Archiv.",
    status: "idee",
    issue: 117,
  },
];

/** Adresse des Issues zu einem Projekt */
export const issueUrl = (issue: number) => `${SITE.issues}/${issue}`;

/**
 * Projekte nach Status, in der Reihenfolge von `PROJECT_STATUSES`; leere
 * Gruppen entfallen. Ist der Chat abgeschaltet (#109), fehlen seine Links:
 * Der Eintrag bleibt, führt aber nicht ins Leere.
 */
export function projectsByStatus({ chat }: { chat: boolean }) {
  return PROJECT_STATUSES.map((status) => ({
    ...status,
    projects: PROJECTS.filter((project) => project.status === status.id).map((project) =>
      project.slug === CHAT_PROJECT && !chat
        ? { ...project, summary: `${project.summary} Derzeit abgeschaltet.`, links: [] }
        : project,
    ),
  })).filter((group) => group.projects.length > 0);
}
