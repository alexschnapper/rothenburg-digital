# Gestaltung

Gilt für alle Seiten von rothenburg.digital (#192). Die Werte stehen in
`public/design/tokens.css`, hier steht, was sie bedeuten und wofür sie da sind.
Technik und Prüfung: [`ENTWICKLUNG.md`](./ENTWICKLUNG.md#design-tokens-und-schrift-119).

## Charakter

**Sorgfältig, ortsverbunden, nüchtern.** Nicht touristisch-romantisch, nicht
behördlich, nicht nach Start-up.

Die Seite ist ein Wegweiser: Sie führt schnell zu einer Antwort und sagt offen,
wie gut die Daten dahinter sind. Zuerst kommt der Alltag, oft am Handy. Die
Datenprüfung ist der Beleg dafür.

Prüffrage für jede Änderung: Hilft das beim Finden, oder zeigt es, wie
verlässlich eine Angabe ist? Wenn beides nicht zutrifft, kann es weg.

## Farben und ihre Bedeutung

| Farbe | Hell | Dunkel | Bedeutung |
|---|---|---|---|
| Weinrot, Fläche | `#8b1e3f` | `#8b1e3f` | Hier geht es weiter: Schilder und Knöpfe, Schrift darauf weiß |
| Weinrot, Text | `#8b1e3f` | `#e8b4c3` | Hervorgehobene Links, Tastaturfokus |
| Textfarbe | `#1a1a1a` | `#f4f4f5` | Inhalt und alles, was die Prüfung sagt, auch das Prüfquadrat |
| Gedämpft | `#3f3f46` | `#d4d4d8` | Nebenangaben wie Stand und Lizenz |
| Graue Fläche | `#f4f4f5` | `#1a1a1a` | Hinweise und Karten zum Vergleichen |

- Was nicht anklickbar ist, ist nicht weinrot. Deshalb sind die Tafeln P1 bis P5
  schwarz umrandet.
- Farbe trägt nie allein eine Aussage. Text erreicht 7:1, Rahmen von
  Bedienelementen 3:1.
- **Ausnahme Charts:** Rot, Gelb, Grün und Blau gibt es nur in den Diagrammen auf
  `/daten`, weil sie im Verlauf beim Lesen helfen. Das Prüfquadrat steht dabei.

## Prägendes Detail: das Prüfquadrat

Ein Quadrat zeigt überall, was die Prüfung ergeben hat.

| Form | Bedeutung |
|---|---|
| voll | in Ordnung |
| halb gefüllt | Warnung |
| Kreuz | Fehler |
| Punkt in der Mitte | Hinweis |
| leer | Angabe fehlt in den Daten |

- Immer mit Wort daneben. Das Zeichen selbst ist für Screenreader ausgeblendet.
- In Textfarbe, nur in Diagrammen in der Farbe der Linie.
- Das Kreuz steht auch vor Fehlermeldungen im Chat.
- Nie als Schmuck, Aufzählungszeichen oder Ankreuzfeld.
- Die Formen stehen einmal in `src/lib/opendata/checkMark.ts`. Auf Seiten
  `CheckMark` und `Missing` aus `src/components/CheckMark.tsx` verwenden.

## Bezug zu Rothenburg

- **Schilder** mit Spitze führen auf der Startseite und auf Fehlerseiten zu den
  Bereichen der Seite (Klasse `.sign`). Links auf fremde Seiten sind einfache Links.
- **Tafeln** tragen die Namen der Parkplätze, wie sie vor Ort heißen.
- **Die Stadtmauer** ist ein dicker Strich zwischen „vor“ und „innerhalb“. Nur
  verwenden, wenn die Lage eine nützliche Auskunft ist und feststeht.
- **Das Logo** ist das Stadttor mit drei Türmen, weiß auf weinrotem Quadrat, ohne
  Verlauf. Der orange Signalpunkt im Tor gehört nur zum Logo, Orange kommt sonst
  nirgends als Gestaltungsfarbe vor. Auf Seiten `Logo.tsx` verwenden.

## Schrift

- **Atkinson Hyperlegible Next** für Text und Bedienung.
- **Barlow Semi Condensed**, nur fett, für Überschriften, Schilder, Tafeln und
  große Zahlen (`font-display`).
- Beide stehen unter der SIL Open Font License, liegen samt Lizenz in
  `public/fonts/` und werden selbst ausgeliefert.
- Fließtext mindestens 16 px, höchstens 75 Zeichen je Zeile. `text-xs` nur für
  kurze Nebenangaben.

## Abstände und Kanten

- Feste Abstände: `gap-section` zwischen Abschnitten, `p-card` in Karten,
  `px-card py-stack` in Hinweisen, `gap-stack` zwischen Karten.
- Alle Kanten sind eckig. `rounded-control` und `rounded-card` bleiben als Namen
  bestehen und haben den Wert 0.
- Listen trennen Linie und Abstand, kein Kasten je Eintrag.

## Aufbau der Seiten

1. Titel und ein Satz, worum es geht
2. die Auskunft, das Wichtigste zuerst
3. was fehlt oder unsicher ist
4. Quelle, Stand, Lizenz und Weiterverwendung

**Zeile oder Karte?** Zeilen für Einträge, die man nacheinander liest (Datensätze,
Parkplätze). Karten in Spalten für viele gleichartige Einträge, die man
vergleicht (Restaurants, Geschäfte, Sehenswürdigkeiten).

Fehlt eine Angabe, steht das da, mit leerem Quadrat. Sie wird nicht weggelassen,
wenn jemand sie erwartet, zum Beispiel die Bezahlung beim Parken.

## Hell und dunkel

Richtet sich nach der Einstellung des Geräts. Beide Fassungen sind gleichwertig
und haben dieselben Bedeutungen. Neue Farben immer für beide festlegen und prüfen.

## Mobil

- Zuerst bei 390 px entwerfen, dann breiter. Ab 320 px läuft nichts seitlich über.
- Auf der Startseite stehen die Bereiche vor der Datenqualität.
- Schilder gehen über die volle Breite, die Erklärung steht unter dem Namen.
- Auch bei doppelter Schriftgröße läuft nichts über und wird nichts abgeschnitten.
  Was nebeneinander keinen Platz hat, rutscht darunter. Umbruchpunkte deshalb in
  `rem`, nie in `px`; `e2e/grosse-schrift.spec.ts` prüft alle Seiten.
- Texte aus den Daten nicht kürzen, wenn es den Rest nirgends zu lesen gibt.

## Was wir nicht machen

- kein Stadtwappen, kein Siegel, nichts, das amtlich wirkt
- keine Fachwerk-, Ritter- oder Postkartenmotive
- keine Verläufe, keine Schatten, keine Emojis
- keine Icon-Karten im Dreierraster, keine Symbole, die nur das Wort daneben wiederholen
- keine verschachtelten Rahmen, keine farbigen Streifen am Rand von Kästen
- keine gesperrten Großbuchstaben über Titeln
- keine Ampelfarben außerhalb der Diagramme
- keine Werbefloskeln, keine erfundenen Zahlen oder Beispielinhalte
- keine Schriften, Bilder oder Skripte von fremden Servern

## Vor dem Abschluss

Screenshots auf Handy und Desktop ansehen, hell und dunkel, und entfernen, was
keine Aufgabe hat. Danach `npm run test:e2e`, das prüft auch AAA.

Teaser und `error_docs/` nutzen die Komponenten nicht. Ändert sich Logo, Farbe oder
Schild, dort von Hand nachziehen; PNG-Icons mit `node scripts/generate-icons.mjs`.
