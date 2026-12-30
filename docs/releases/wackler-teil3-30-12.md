# Wackler im Handy-Teil 3: «Nicht jetzt» wird vor dem Neuladen gespeichert, der gewählte Chip wird nicht mitten im Wischen gemessen

PR #2799 · 30.12.2026 · Auftrag: Koordinator (Handy-Teil 3 rot bei den PRs 2776, 2780 und 2781, mit wechselnden Tests)

## Was ist neu
Nichts Sichtbares in der App, nur zwei Tests werden stabil.

- **Befund zuerst:** Die roten Läufe waren noch Läufe mit FÜNF Handy-Teilen (gestartet 13:23 bis 14:36 UTC, vor PR 2795, der um 15:20 UTC auf drei Teile umstellte). Teil 3 ist also nicht durch die Umstellung zu schwer geworden; der Teil hat nur eine Reihe wackliger Tests. Die ersten Läufe mit drei Teilen starteten erst 17:48 UTC. `nachtfahrt` war echt rot durch PR 2796 und ist mit PR 2797 repariert.
- **`meditation-laenger.spec.js` («you often sit on …», Zeile 163):** Nach «Nicht jetzt» verschwindet der Hinweis sofort, die Ruhe für 30 Tage (`flow.medLaenger`) wird aber einen Moment später in die Datenbank geschrieben. Lädt der Test davor neu, schneidet das Neuladen das Schreiben ab und der Hinweis ist wieder da («Expected 0, Received 1»). Nachgestellt unter 4-facher Prozessorbremse (2 von 4 rot), nach der Reparatur 12 von 12 grün. Der Test wartet jetzt vor dem Neuladen auf den Eintrag.
- **`rahmen-chips.spec.js` («the chosen chip is always in view», Zeile 26):** Der gewählte Chip wird nach dem Antippen in die Sicht gewischt; der Test las seine Lage nur einmal («Received -136», mitten im Wischen). Der Test wartet jetzt, bis der Chip im Bild steht.

## Was fällt weg oder rutscht tiefer
- Nichts; keine Erwartung wurde gelockert, nur das Warten auf den Endzustand eingebaut.

## Selbst entschieden
- Nicht angefasst, weil nicht belegt: `packenstrom.spec.js:59` (steht schon auf der Wackelliste), `meilensteine-zahlen.spec.js:50` und `racesleep.spec.js:23` (rot nur im Lauf von PR 2780, lokal grün); bleiben beobachten.

## Entscheide (für decisions.md)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts von Hand. Wackelliste: Zeilen `meditation-laenger.spec.js` und `rahmen-chips.spec.js` mit Ursache und PR-Nummer, Stand «beobachten».
