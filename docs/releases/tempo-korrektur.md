# Tempo: ehrliche Zahlen für die zwei Pakete vom 29.11.

PR (Nummer folgt) · 29.11.2026 · Auftrag: Noah «a» 29.11.2026 16:32 (Thread «App doppelt so schnell machen»)

## Was ist neu
- **Nichts Sichtbares geändert, nur Text:** Die Wiederholung der Messung nach dem Merge zeigte, dass das stille Laden der Seiten (PR 1879) **keinen messbaren Gewinn** bringt: die Zahl «Touren 4 s → 1 s» der ersten Messung war vom Zeitpunkt abhängig. Die Neuigkeit in der App, die Release-Datei und der Entscheid sagen jetzt, was gemessen wurde. «Rechnen» (PR 1878) ist mit 5 bis 10 % der Startarbeit bescheiden; auch das steht jetzt so da.
- Das stille Laden bleibt: mit ihm ist der erste Besuch einer Seite schneller (Touren 0.6–0.7 s gegen 2.3–5.6 s ohne), die Wartezeit von 12 s ist neutral.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Kein neuer Newseintrag; nur der Text von `seiten-spaeter-laden.js` wurde ehrlicher.

## Entscheide (eigene Datei `docs/decisions/tempo-korrektur.md`)
- 29.11.2026: Gewinne erst nennen, wenn die Wiederholung in zweiter Reihenfolge dasselbe zeigt.

## Stand im Plan (roadmap.md / vorhaben.md)
- Tempo: Paket 1 (stilles Laden) neutral, Paket 2 (Rechnen) bescheiden; offen bleiben Paket 1b (deutsche Texte), Paket 3 (Datenbank beim Start), Paket 4.

## Prüfschritte (nach dem Merge)
1. Neuigkeiten öffnen: der Eintrag «Seiten laden im Hintergrund etwas später» sagt ehrlich, dass man kaum einen Unterschied merkt.
