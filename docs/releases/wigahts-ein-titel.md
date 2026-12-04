# Ich › «Wi gaht's?» hat nur noch einen Titel

04.12.2026 · Auftrag: Noah «1a 2a 3a» auf den impeccable-Gesamttest vom 04.12.2026 (Paket P-3, Punkt 3 «Wi gaht's? zweimal»); Thread «Wie geht's-Fragen täglich sichtbar machen»; Ziel Klarheit

## Was ist neu
- Der zweite Titel «Wi gaht's?» mit dem Zusatzsatz «ändern, ausschalten, eigene anlegen» fällt weg (`Abfragen.svelte`). Der Kopf der Seite sagt «Wi gaht's?» schon, mit der Zahl der Fragen, die an sind. Die Knöpfe «Fragen und Bereiche bearbeiten» und «Neue eigene Frage» stehen gleich darunter.
- Der Befund im Bericht («Auswertung kommt erst nach den Einstellungen») ist seit dem Schritt «Fragen an dich selbst: ein Weg» erledigt: die Auswertung steht nicht mehr auf dieser Seite, sondern unter Auswerten › Verlauf.

## Was fällt weg oder rutscht tiefer
- Fällt weg: die zweite Überschrift und ihr Zusatzsatz.
- Rutscht tiefer: nichts.

## Selbst entschieden
- Der Test `abfragen.spec.js` (AB-O) prüft statt der alten Überschrift jetzt, dass es genau eine Überschrift «Wi gaht's?» gibt und dass der Bearbeiten-Knopf in dem Block steht; die Reihenfolge-Prüfung (Fragen vor den Regeln, im ersten Bildschirm) bleibt.
- `data-ab-questions` sitzt jetzt auf der Knopfzeile; die ältere Neuheit «Reihenfolge» zeigt weiter auf diese Stelle.

## Entscheide
- `docs/decisions/wigahts-ein-titel.md`

## Stand im Plan
- Impeccable-Gesamttest 04.12.2026: P-3 umgesetzt.
