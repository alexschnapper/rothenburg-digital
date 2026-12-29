# Projekte unter dem Dach rothenburg.digital

rothenburg.digital ist eine eigenständige Initiative von Alexander Schnapper. Unter diesem Dach entstehen einzelne Projekte (Issue #162). Keines davon bestimmt das Ganze, und jedes kann eigenständig werden.

Die Übersicht steht auf der Seite `/projekte`. Sie kommt aus einer einzigen Datei, [`src/lib/projects.ts`](../src/lib/projects.ts).

## Status

| Status | Bedeutung |
|---|---|
| Läuft | Fertig und nutzbar, wird laufend gepflegt |
| Demonstrator | Zeigt, was möglich ist, ist aber kein eigenständiges Angebot |
| Geplant für 2027 | Als Pilot vorgesehen, noch nicht umgesetzt |
| Ideen | Noch offen, wie es damit weitergeht; manches lässt sich schon ausprobieren |

## Ein neues Projekt anlegen

1. Issue anlegen: Worum geht es, wem nützt es, welche Daten braucht es?
2. Eintrag in `src/lib/projects.ts` mit Status `idee` und der Nummer des Issues.
3. Ändert sich der Stand, dort den Status anpassen. Sobald es etwas zu sehen gibt, kommt ein Link dazu.

## Unterseite oder eigenständig?

**Unterseite in diesem Repo** ist der Normalfall, solange ein Projekt dieselben Daten und dieselbe Technik nutzt.

**Eigenes Repo und eigene Subdomain** (`name.rothenburg.digital`) lohnen sich, wenn mindestens eines zutrifft:

- Das Projekt braucht eine andere Technik, etwa eine Karte mit eigener Berechnung oder einen Server für Sensordaten.
- Andere Menschen entwickeln oder verantworten es.
- Es hat einen eigenen Betrieb, zum Beispiel Hardware oder eigene Laufzeiten.

In der Übersicht bekommt es dann die neue Adresse als Link und das Feld `repo`.

Ein Beispiel ist [rothenburg-stadtrat](https://github.com/alexschnapper/rothenburg-stadtrat): eigenes Repo, eigene Technik und eine eigene Testseite, in der Übersicht als Idee geführt.

## Was alle Projekte gemeinsam haben

- Offener Quellcode, Daten mit Quelle und Lizenz
- WCAG AAA als Maßstab
- Kein Tracking
- Klarer Hinweis, dass es kein Angebot der Stadt oder des Rothenburg Tourismus Service (RTS) ist
- Ein Link zurück zu rothenburg.digital

Eigenständige Projekte tauschen Daten über die offenen Feeds unter `/daten` aus, nicht über gemeinsamen Code. So kann sich jedes Projekt ändern, ohne andere zu stören.

## Wenn ein Projekt endet oder weitergegeben wird

Ein Projekt darf enden oder an andere übergehen. Dann wird der Eintrag entfernt oder verweist auf die neue Adresse. Das Dach ändert sich dadurch nicht.

## Verhältnis zum OK Lab Rothenburg (in Gründung)

Das OK Lab Rothenburg (in Gründung) ist ein eigenes, geplantes Vorhaben. Es kann Partner einzelner Projekte sein, trägt rothenburg.digital aber nicht (#161).
