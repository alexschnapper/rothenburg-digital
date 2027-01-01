# TODO

Handgriffe, die kein Deploy erledigt. Erledigtes abhaken oder löschen; alles
andere gehört in die [Issues](https://github.com/alexschnapper/rothenburg-digital/issues).

## Fehlerseiten in Plesk hochladen

Seit 01.01.2027 im neuen Design (#192, PR #194). Ein Deploy spielt sie nicht ein,
und laut Anleitung ist auch die Einrichtung in Plesk noch offen. Schritte:
[`docs/DEPLOYMENT.md`, „Fehlerseiten“](docs/DEPLOYMENT.md#fehlerseiten-54).

Je Domain: benutzerdefinierte Fehlerdokumente aktivieren, alle sieben Dateien aus
`error_docs/` in den Ordner `error_docs` der Domain laden, nginx-Anweisung für 504
ergänzen, prüfen.

- [ ] dev (zuerst, zum Testen)
- [ ] staging
- [ ] prod

Danach in `docs/DEPLOYMENT.md` den Hinweis „noch nicht durchgeführt“ entfernen.
