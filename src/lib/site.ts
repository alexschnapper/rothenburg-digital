/**
 * Zentrale Projektangaben (Issue #115): Namen, Rollen und Adressen, die an
 * vielen Stellen vorkommen — Seiten, Footer, Feeds, DCAT-Katalog, Chat-Prompt.
 * Ändert sich etwas, wird es nur hier geändert.
 *
 * Markdown (README, `docs/`) und `public/teaser.html` können diese Datei
 * nicht einbinden. Dort hält `site.test.ts` die Schreibweisen im Blick: Er
 * meldet veraltete Formen wie „RTS“ ohne ausgeschriebenen Namen und Texte,
 * die das OK Lab als Träger nennen.
 */

const REPO = "https://github.com/alexschnapper/rothenburg-digital";

/** Das Projekt selbst. */
export const SITE = {
  name: "rothenburg.digital",
  url: "https://rothenburg.digital",
  repo: REPO,
  issues: `${REPO}/issues`,
  newIssue: `${REPO}/issues/new`,
  license: `${REPO}/blob/main/LICENSE`,
  /** Datei im veröffentlichten Stand (`main`), z. B. `docs/datenqualitaet.md` */
  file: (path: string) => `${REPO}/blob/main/${path}`,
  commit: (sha: string) => `${REPO}/commit/${sha}`,
} as const;

/**
 * Wer hinter dem Projekt steht (#161): eine eigenständige Initiative, kein
 * Projekt einer Organisation. Das geplante OK Lab ist möglicher Partner, nicht
 * Träger, und kommt deshalb hier nicht vor.
 */
export const INITIATIVE = {
  initiator: "Alexander Schnapper",
  /** Öffentlicher Kontakt, steht auf `/ueber` (#183) */
  email: "alexschnapper@gmail.com",
} as const;

/** Die Stadt als Herausgeberin der offenen Daten. */
export const CITY = {
  name: "Stadt Rothenburg ob der Tauber",
  website: "https://www.rothenburg.de",
} as const;

/**
 * Rothenburg Tourismus Service. Im Text immer mit Namen, die Abkürzung nur in
 * Klammern dahinter (`full`), nie „RTS“ allein.
 */
export const RTS = {
  name: "Rothenburg Tourismus Service",
  full: "Rothenburg Tourismus Service (RTS)",
  website: "https://www.rothenburg-tourismus.de",
  /** Kontakt der Tourist-Information, laut bydata auch für Datenfragen (#66) */
  email: "info@rothenburg.de",
  /** Projekt, aus dem die offenen Daten der Stadt stammen */
  graph: "RTS-Graph",
  /** Technische Grundlage des RTS-Graph; Kennung `skg-…` bei bydata */
  knowledgeGraph: "Social Knowledge Graph",
} as const;

/**
 * Leitsatz und Kurzvorstellung, gleich auf der Startseite der App und auf der
 * Teaser-Seite. `site.test.ts` prüft, dass `public/teaser.html` (und für den
 * Leitsatz die README) genau diesen Wortlaut enthält.
 */
export const TAGLINE = "Offene Daten für Rothenburg ob der Tauber – geprüft, ergänzt, anschlussfähig.";
export const INTRO = `Eine unabhängige Civic-Tech-Initiative von ${INITIATIVE.initiator}. Sie prüft die offenen Daten der Stadt regelmäßig, bereitet sie verständlich auf und macht sichtbar, wo die Datenbasis noch Lücken hat.`;

/** Rollenabgrenzung, gleich auf jeder Seite und im Chat. */
export const ROLE_DISCLAIMER = `Kein offizielles Angebot der ${CITY.name} oder des ${RTS.full}.`;

/** Wer hinter dem Projekt steht, als ein Satz. */
export const ABOUT = `${SITE.name} ist eine unabhängige Open-Source-Initiative, gegründet und entwickelt von ${INITIATIVE.initiator}.`;
