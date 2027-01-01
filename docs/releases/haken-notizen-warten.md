# Wackler: haken-notizen NZ-5 lädt neu, bevor der Haken gespeichert ist

PR #2833 · 01.01.2027 · Auftrag: Tests-Thread (Handlauf der Vollen Prüfung 53089583220 auf main nach PR 2832: 34 von 35 grün, rot nur `haken-notizen.spec.js:123`, Computer)

## Was ist neu
Nichts Sichtbares in der App, nur ein Test wird stabil.

- **`haken-notizen.spec.js` (NZ-5, «Ändern» im ⋯ einer Zeile der Liste):** Der Test tippt den Haken und lädt die Seite sofort neu (die Uhr des Tests steht still, die Meldung nach dem Haken würde sonst die Zeile verdecken). Der Haken wird aber einen Moment nach dem Tipp in die Datenbank geschrieben; lädt der Test davor neu, schneidet das Neuladen das Schreiben ab, die Liste in «Haken-Verlauf» ist leer («Noch kein Haken in diesem Zeitraum») und das ⋯ der Zeile gibt es nicht. Nachgestellt: lokal auf dem Computer 1 von 1 rot auf dem Stand von main (auch im Handlauf beide Versuche rot); mit der Reparatur 10 von 10 grün (Handy und Computer, ganze Datei).
- **Reparatur:** Der Test wartet nach dem Tipp auf den Eintrag in `flowLog` (`expect.poll` auf `noteOfLog`), dann erst lädt er neu.

## Was fällt weg oder rutscht tiefer
- Nichts; keine Erwartung gelockert, kein Zeitlimit verlängert.

## Selbst entschieden
- Warum der Haken seit kurzem später geschrieben wird als früher, habe ich nicht bis zum Ursprung verfolgt; die App verhält sich richtig (der Haken ist gespeichert, sobald die Seite ruhig steht), nur der Test war zu schnell. Die Zeile steht auf der Wackelliste auf «beobachten».
- Im selben Handlauf rot war sonst nichts; `localai.spec.js:62` (Handy, am 31.12. 14:56 UTC zweimal rot, 3 Minuten Zeitlimit beim Suchfeld) war im Handlauf grün und bleibt beobachtet.

## Entscheide (für decisions.md)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts von Hand. Volle Prüfung: `haken-notizen.spec.js` grün. Wackelliste: Zeile «haken-notizen.spec.js:123 (NZ-5)» auf «beobachten».
