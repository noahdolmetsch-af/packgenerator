# Was war dabei: lange Namen passen

PR folgt · 23.12.2026 · Auftrag: Noah («Gesamttest mit Backup vom 23.12.»), Reparatur ohne Frage

## Was ist neu
- Auf der Seite «Was war dabei» (`#/dabei/<Tour>`) schob ein langes Wort im Namen eines Teils («Kurze Hose (Reissverschlusstaschen)», «Reparatur Zelt/Isomatte/Tasche», «Snack (Biber/Banane/Sandwich/Nüsse)») seine Kachel in die Breite. Die Kachel überdeckte die Nachbarkachel, und die Seite liess sich am Handy zur Seite schieben (477 statt 390 Pixel; am Laptop 1454 statt 1440). Gefunden im Gesamttest mit dem Backup vom 23.12. bei 16 von 67 Touren am Handy.
- Jetzt bleibt jede Kachel in ihrer Spalte, und lange deutsche Wörter werden an einer Silbe getrennt (`grid-template-columns: minmax(0, 1fr)` und `hyphens: auto` in `src/pages/Dabei.svelte`, wie bei den anderen Kachelrastern).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Neuer Test in `tests/e2e/dabei.spec.js`: ein sehr langer Name bei 320 px, die Seite bleibt in der Breite und keine Kachel überdeckt eine andere.
- Selbsterklärend geprüft: nichts kommt dazu, die Kacheln sind lesbarer, nichts wird schlechter.

## Entscheide
- keine neuen

## Stand im Plan
- unverändert

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Am Handy (390): `#/dabei/` einer Tour mit dem Teil «Kurze Hose (Reissverschlusstaschen)» öffnen: keine Kachel überdeckt eine andere, die Seite bewegt sich nicht zur Seite.
2. Am Laptop (1440): dasselbe bei einer Tour mit «Reparatur Zelt/Isomatte/Tasche»: kein Seitwärts-Scrollen.
