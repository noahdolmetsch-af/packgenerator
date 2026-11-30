# PR-Auswahl: je Datei fragen, über 250 Tests alles laufen lassen

PR #1916 · 30.11.2026 · Auftrag: Frage von PR 1912 (Bündler), Noahs «Ja» auf Variante a

## Was ist neu
- Nichts Sichtbares geändert, nur die Auswahl der Handy-Tests in `scripts/ci-scope.mjs` (und Tests dazu in `tests/ci-scope.test.js`).
- Die Karte wird pro geänderter Datei gefragt (`mappedPerFile`). Eine Startdatei im PR löscht die Tests der anderen Dateien nicht mehr. Probe mit dem echten Stand: Heute (Startdatei) plus «Vergangene Touren» ergab vorher 13 Tests, jetzt 31, darunter `v0490` und `trips-0301`.
- Mehr als 250 Tests aus allen Dateien: alle Tests laufen (vorher nur der Kern). Dazu gibt es keine «Schwer»-Stufe und kein Label «voll».
- Kopfkommentar von `ci-scope.mjs`, Block 7 in `docs/regeln.md` und `docs/decisions/pr-auswahl-je-datei.md` nachgeführt.

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Noahs «Ja» als Antwort auf Frage a gelesen (die Frage ging über den Koordinator; sein «Ja» kam im Thread ohne Bezug). Wenn er b meinte, geht das mit einem Zeilentausch zurück.
- Die schnelle Stufe der «Schwer»-PRs fragt jetzt auch je Datei, bleibt bei über 250 Tests aber beim Kern (sie soll schnell bleiben).
- Kein Neuigkeiten-Eintrag: für den Nutzer ändert sich nichts.

## Entscheide
- `docs/decisions/pr-auswahl-je-datei.md`.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.
