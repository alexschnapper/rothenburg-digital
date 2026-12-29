<div align="center">
  <img src="./public/rothenburg_digital.svg" alt="Rothenburg.digital Logo" width="96" height="96" style="border-radius: 20px;">
  
  # rothenburg.digital
  
  **Offene Daten für Rothenburg ob der Tauber – geprüft, ergänzt, anschlussfähig.**
  
  *Eine unabhängige Civic-Tech-Initiative von Alexander Schnapper.*
  
  🇩🇪 Deutsch · [🇬🇧 English](./README.en.md)
  
  [![Website](https://img.shields.io/badge/Website-rothenburg.digital-c2410c?style=flat-square)](https://rothenburg.digital/)
  [![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg?style=flat-square)](./LICENSE)
  [![WCAG AAA](https://img.shields.io/badge/Barrierefreiheit-WCAG%20AAA-15803d?style=flat-square)](https://www.w3.org/WAI/WCAG22/quickref/)
  [![Status](https://img.shields.io/badge/Status-In%20Entwicklung%20(Fr%C3%BChjahr%202027)-0284c7?style=flat-square)](https://github.com/alexschnapper/rothenburg-digital/milestones)
</div>

## Worum es geht

rothenburg.digital ist eine unabhängige Civic-Tech-Initiative, gegründet und entwickelt von Alexander Schnapper. Sie kümmert sich um die offenen Daten von Rothenburg ob der Tauber: prüfen, aufbereiten, zurückgeben.

Die Stadt stellt 18 Datensätze offen ins Netz. Gepflegt werden sie vom Rothenburg Tourismus Service (RTS) im Projekt RTS-Graph, veröffentlicht über [bydata](https://rothenburg.bydata.de/). rothenburg.digital baut darauf auf und ersetzt keine bestehende Seite.

> **Kein offizielles Angebot** der Stadt Rothenburg ob der Tauber oder des Rothenburg Tourismus Service (RTS). Wer einen Besuch plant, ist auf [rothenburg-tourismus.de](https://www.rothenburg-tourismus.de/) richtig.

## Was schon läuft

Zu sehen in einer Vorschau, öffentlich ab Frühjahr 2027.

| Bereich | Was er macht |
|---|---|
| **Datenqualität** | Prüft jede Woche alle Datensätze: vollständig, aktuell, plausibel, richtig lizenziert? [Aktueller Bericht](https://github.com/alexschnapper/rothenburg-digital/blob/dev/docs/datenqualitaet.md) · [So fließen die Daten](./docs/datenfluss.md) |
| **Seiten für den Alltag** | Parken und E-Laden, Essen und Trinken, Einkaufen, Sehenswürdigkeiten, Notfall und Hitze |
| **Daten zum Weiterverwenden** | GeoJSON je Bereich, Termine als Kalender, Katalog nach DCAT-AP. Quelle und Lizenz stehen an jedem Eintrag |
| **Chat** | Demonstrator: beantwortet Fragen aus den geprüften Daten, auch in Einfacher Sprache. Auf rothenburg.digital zunächst aus |

## Was geplant ist

Für 2027 sind Versuche mit Sensoren vorgesehen, **noch ist nichts davon umgesetzt** ([#73](https://github.com/alexschnapper/rothenburg-digital/issues/73)):

- **Offenes Funknetz:** LoRaWAN über [The Things Network](https://www.thethingsnetwork.org/), in das auch Schulen, Betriebe und Privatleute eigene Sensoren einbinden können. Ein bis zwei Gateways an erhöhten Punkten sind der erste Schritt.
- **Stadtbäume:** Bodenfeuchte an jungen Bäumen messen, damit gezielter gegossen werden kann. Vorbild ist „Gieß den Kiez“ in Berlin.
- **Hitze in der Altstadt:** enge Gassen mit kühleren Orten wie Burggarten und Taubertal vergleichen.
- **Freie Parkplätze:** Belegung auf wenigen Stellplätzen vor der Stadtmauer testen, ohne Kennzeichen zu speichern.

Dazu kommen Ideen wie Wege im Schatten oder Ratsinformationen als offene Daten. Wie aus einer Idee ein Projekt wird, steht in [`docs/PROJEKTE.md`](./docs/PROJEKTE.md). Schon eigenständig ist [rothenburg-stadtrat](https://github.com/alexschnapper/rothenburg-stadtrat).

## Fahrplan

- **Bis Ende Februar 2027, öffentlicher Start (v1.0):** Meldeweg für Datenfehler ([#10](https://github.com/alexschnapper/rothenburg-digital/issues/10)), Presse und Vorträge ([#111](https://github.com/alexschnapper/rothenburg-digital/issues/111)), Feinschliff ([#163](https://github.com/alexschnapper/rothenburg-digital/issues/163))
- **2027:** Sensorik-Pilot ([#73](https://github.com/alexschnapper/rothenburg-digital/issues/73)), Luftqualität ([#5](https://github.com/alexschnapper/rothenburg-digital/issues/5))
- **Offen:** Ratsinformationen ([#30](https://github.com/alexschnapper/rothenburg-digital/issues/30)), Termine von Partnerseiten ([#117](https://github.com/alexschnapper/rothenburg-digital/issues/117)), weitere Sprachen ([#4](https://github.com/alexschnapper/rothenburg-digital/issues/4))

Was bisher fertig wurde, steht in den [Releases](https://github.com/alexschnapper/rothenburg-digital/releases), alles Weitere in den [Milestones](https://github.com/alexschnapper/rothenburg-digital/milestones).

## Grundsätze

- **Barrierefreiheit:** Maßstab ist WCAG AAA, automatisch geprüft bei jeder Änderung. Daten zu stufenfreien Wegen gibt es noch nicht; sobald es sie gibt, sollen sie dazukommen.
- **Datenschutz:** kein Tracking, Server in Deutschland, Sprachmodell in der EU.
- **Offen:** Quellcode unter GPLv3, Daten in offenen Formaten.

## Technik und Entwicklung

Next.js, Tailwind CSS, Vercel AI SDK mit Mistral. Betrieb auf einem eigenen Server in Deutschland (Plesk, Node.js). Entwickelt wird auf `dev`; `main` trägt den veröffentlichten Stand.

```bash
npm install
cp .env.example .env.local   # MISTRAL_API_KEY eintragen
npm run dev                  # http://localhost:3000
```

- **Lokal starten, Feature-Flags, Projektstruktur:** [`docs/ENTWICKLUNG.md`](./docs/ENTWICKLUNG.md)
- **Umgebungsvariablen und Deployment:** [`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md)
- **Abhängigkeiten und Schwachstellen:** [`docs/ENTWICKLUNG.md`](./docs/ENTWICKLUNG.md#abhängigkeiten)
- **Schutz des Chats:** [`docs/SICHERHEIT-PROMPTS.md`](./docs/SICHERHEIT-PROMPTS.md)

## Mitmachen

Hinweise auf Fehler, Ideen, Code oder ein Dach für ein Gateway: Alles hilft.

- **Idee oder Fehler:** [Issue auf GitHub](https://github.com/alexschnapper/rothenburg-digital/issues)
- **Presse und Vorträge:** [`docs/presse.md`](./docs/presse.md)

## Lizenz

Der Quellcode steht unter der [GNU General Public License v3.0](./LICENSE).
Die Daten in den Feeds unter `/daten/…` stehen nicht unter der GPLv3, sondern unter der Lizenz ihres Quelldatensatzes der Stadt (CC0, CC BY 4.0 oder CC BY-SA 4.0, angegeben in jeder Datei). Mischt ein Feed Datensätze, gilt die strengste Lizenz.
