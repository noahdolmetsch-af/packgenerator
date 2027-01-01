# Jahreswechsel: acht Tests rechnen nicht mehr ins Vorjahr zurück und zählen nicht mehr am Tag der Jahreszeit

PR #2832 · 01.01.2027 · Auftrag: Koordinator («main ist rot seit dem Jahreswechsel, Reparatur mit Vorrang»; Volle Prüfung 53072149138)

## Was ist neu
Nichts Sichtbares in der App, nur Tests. Die Uhr der Tests steht im Januar auf Mittwoch, 20.01.2027 (Tag 20 des Jahres). Alles, was «vor 30, 40 oder 60 Tagen» liegen sollte, fiel dadurch ins Vorjahr, und Jahreskarten («dieses Jahr») waren leer.

- **`velo-blick.spec.js`, `velo-verlauf.spec.js`:** Die Tage «vor 40/60/30 Tagen» werden auf den 1. Januar des laufenden Jahres begrenzt (`inYear`), sonst fehlen sie in der Jahresansicht.
- **`neuland.spec.js`:** Die Karten-Reihe beginnt höchstens am 1. Januar (Kantons-Bingo und «dieses Jahr» zählen nur das laufende Jahr).
- **`ziele.spec.js`:** Die Gesundheitstage liegen auf den echten letzten drei Tagen, und die Zahl der Nachlade-Anfragen wird aus den fehlenden Tagen gerechnet (`azmjahr.js` fragt je 30-Tage-Fenster einmal), nicht mit festem «mehr als 3».
- **`scrollen-listen-km.spec.js`:** Das Kilometerbuch zeigt nur das neueste Jahr; der Test öffnet zuerst das ältere Jahr, dann zählt er die Monate.
- **`kursblick.spec.js` («neue Titel entdecken …»):** Die Beispielkurse enden am 20.11.2026 und die Beispiel-Wunschliste kauft 60 Tage zurück; der Test steht darum auf dem 21.11.2026 (eigene Uhr).
- **`tippzahl.spec.js`:** Die Links auf Heute hängen am Tag: «Auf das Velojahr zurückblicken» gibt es nur im Dezember (`SEASON_RULES`), die Tagesidee führt jeden Tag zu einer anderen Sammlung. Die Basisdatei wurde am Mi 16.12.2026 gezählt; der Roboter zählt jetzt wieder an diesem Tag (Seite und Test), dann stimmt es in jedem Monat. Bewiesen: auf der Januar-Uhr rot mit «bikes?tab=care&view=year 1 → 2» und «#/me/frei/sammlungen 2 → 3», mit dem Messtag grün.
- **`pruefaelle-packliste.spec.js` (PF16):** Kein Jahreswechsel. Der große Knopf ist erst «Tasche für Tasche packen» und wird nach dem Abhaken zum Link auf den Fahrtag; der Test wartet jetzt auf diesen Link, bevor er tippt. Lokal nicht auslösbar (auch unter Bremse 4 nicht): Ursache durch die Quelle (`CalmPack.svelte`), nicht durch einen Fehlschlag belegt.

## Was fällt weg oder rutscht tiefer
- Nichts; keine Erwartung gelockert, keine Ausnahmeliste.

## Selbst entschieden
- Nicht angefasst: `suche-oben.spec.js:23` und `heute-gewohnheiten.spec.js:17` waren in der Neujahrs-Nacht je einmal rot, lokal grün und ohne Jahresbezug; beide bleiben «beobachten».
- Weitere Tests mit «dieses Jahr» oder festen 2026-Tagen können im Februar oder März auffallen (die Volle Prüfung läuft nur einmal am Tag).

## Entscheide (für decisions.md)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts von Hand. Volle Prüfung auf main: die neun Specs müssen grün sein. Wackelliste: `pruefaelle-packliste` (PF16), `suche-oben`, `heute-gewohnheiten` als «beobachten».
