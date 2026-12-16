# Nichts doppelt: aufräumen und Doppel-Wächter

PR #<Nummer> · 16.12.2026 · Auftrag: Noah «1a 2a» und «a» (Thread «Doppelte Einträge in Aktivitäten entfernen»)

## Was ist neu
- Nach jeder Strava-Runde räumt die App auf (`src/lib/flow/doppelt-aufraeumen.js`): ein Haken, den die Uhr selbst gemacht hat, geht, wenn die Strava-Aktivität derselben Einheit einen eigenen Haken hat; sein «Wie war's» wandert zum Strava-Haken. Dieselbe Fahrt, die Strava zweimal hat (Zwift und die Aufzeichnung des Garmin daneben, ein Lauf zweimal hochgeladen), wird zusammengefasst; die Zwift-Fahrt bleibt. Alles steht in «Zuletzt gelöscht», die Strava-Aktivität wird nicht neu geholt, und was du zurückholst, bleibt zurück.
- Dieselbe Aufzeichnung der Uhr zweimal (gleicher Typ, Start, Minuten) ist eine Einheit (`joinPieces`).
- Doppel-Wächter: `tests/doppel-waechter.test.js` (jeder PR) macht den PR rot, wenn dieselbe Einheit aus Fitbit, Strava, Garmin und als Haken in der Liste oder in den Summen zweimal steht; `scripts/doppel-pruefung.mjs <Backup>` prüft echte Daten.
- Kleine Teile in eigene Datei gelegt: `src/lib/flow/tick-gleich.js` (die Regel «Haken der Uhr gleich Einheit»), damit Liste und Aufräumen sie teilen.

## Was fällt weg oder rutscht tiefer
- Sechs alte Strava-Doppel (03.10.2025 zweimal, 11.11.2025 zweimal, 18.01.2026, 28.01.2026): je eine Aufzeichnung weniger in Liste und Zahlen, in «Zuletzt gelöscht» zurückholbar.

## Selbst entschieden
- Kein neuer Bildschirm und kein Knopf: das Aufräumen läuft still wie das automatische Zählen; «Zuletzt gelöscht» ist der Weg zurück (Funktionsstopp bis 17.12.).
- Ein Paar bleibt unberührt, wenn die gehende Fahrt im Fahrtenbuch steht (Kilometer eines Velos nie verändern ohne Noah; der nächste Abruf würde die Zeile neu schreiben).
- Keine «Was ist neu»-Datei: nichts Sichtbares ausser weniger doppelten Zeilen.

## Entscheide (eigene Datei `docs/decisions/aktivitaeten-nicht-doppelt.md`)
- 16.12.2026: Noah «1a 2a» (Daten: aufräumen, zusammenfassen) und «a» (Doppel-Wächter).

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ich › Daten › «Zuletzt gelöscht»: sechs Einträge «Afternoon Ride», «Evening Ride», «Afternoon Run» erscheinen nach der nächsten Strava-Runde; «Zurück» holt einen zurück, und er bleibt zurück.
2. Training › Aktivitäten: an den sechs Tagen steht jede Fahrt einmal.
