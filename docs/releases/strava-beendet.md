# «Strava ist beendet»: ein Schalter für Juni 2027

PR folgt · 08.12.2026 · Auftrag: Noah «1a 2a» (Ausfall-Test, Thread «Prüfen, ob die App bei Ausfällen ruhig weiterläuft»)

## Was ist neu
- Auf der Strava-Seite (Ich › Verbindungen › Strava, sobald verbunden) hat «Fahrten holen» eine dritte Wahl: **«Strava ist beendet»**. Dann holt die App nichts mehr von Strava (kein «Jetzt holen», kein Holen beim Öffnen, kein Ziehen auf Heute) und meldet nichts. Eine ruhige Zeile sagt, warum; die geholten Fahrten bleiben. «Automatisch beim Öffnen» holt wieder.
- `src/lib/stravasync.js` (`FETCH_MODES`), `src/lib/strava/client.svelte.js` (`fetchNow` liest die Einstellung aus der Datenbank), `src/lib/strava/StravaPage.svelte`; Tests `tests/stravaclient.test.js`, `tests/e2e/strava-beendet.spec.js`.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Die dritte Wahl steht in der bestehenden Liste «Fahrten holen», kein neuer Block (Content first). Die Zeile bei «beendet» ersetzt Knopf und Fehlerzeile derselben Karte.
- Die Freundesliste (eigener Server) bleibt, nur Strava selbst wird nicht mehr gefragt.
- Prüfregel Block 1: Seite erklärt sich selbst (eine ruhige Zeile sagt, was gilt und wie man zurückkommt), nichts überladen (nur bei der neuen Wahl eine Zeile), nichts schlechter (ohne die Wahl ist alles wie vorher).

## Entscheide (eigene Datei `docs/decisions/strava-beendet.md`)
- 08.12.2026: Noah «1a 2a»: Schalter ja; angetippte Anfragen ohne Zeitgrenze.

## Stand im Plan (roadmap.md / vorhaben.md)
- Plan «App bis 21.12. wartungsfrei»: offene D-Fragen des Ausfall-Tests beantwortet und gebaut.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Öffne die Strava-Seite und wähle «Strava ist beendet»: «Jetzt holen» verschwindet, eine ruhige Zeile erscheint, die Fahrten bleiben.
2. Wähle «Automatisch beim Öffnen»: der Knopf ist wieder da (nur zum Ansehen, nicht holen, wenn du Strava nicht mehr brauchst).
