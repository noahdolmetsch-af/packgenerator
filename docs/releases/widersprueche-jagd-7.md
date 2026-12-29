# Ein Flaschenhalter ist keine Tasche (Runde 7)

Noah 29.12.2026 («flaschenhalter soll keine tasche mehr sein sondern das ist ein fehler. Ich nehme an packen sollte nur inhalt zählen und velo seite taschen, halterungen und inhalt», Thread «Widersprüche auf der ganzen Live-Seite finden und beheben»).

## Was ist neu
- Die Kernzeile der Packen-Seite zählt nur den Inhalt: «86 Teile · ~11 kg mit Essen und Wasser». Vorher stand dort «86 Teile: 1 Tasche, 1 Flaschenhalter, dazu am Velo und am Körper» und widersprach der Velo-Seite («1 Tasche, 2 Flaschenhalter»), weil die eine Zeile nur Orte mit Inhalt zählte.
- Alle übrigen Stellen, die Taschen zählen, trennen den Flaschenhalter von der Tasche (`keyWords` und `bagKeys` in `src/lib/bikes/bagwords.js`): Taschen-Plan («n kg in 1 Tasche, 2 Flaschenhalter»), «Velo mit …», Setup-Wahl, Packtag («noch n Teile in …»), die Zwischenseite vor der Fahrt und die Packliste im Rückblick. «Am Körper» und «Am Velo montiert» zählen nirgends als Tasche.

## Was fällt weg oder rutscht tiefer
- `placeWords` (der Satz über die Orte mit Inhalt) fällt weg.
- Der Test `impeccable-touren.spec.js` prüfte «n Teile: n Tasche»: angepasst auf «n Teile», ohne Tasche, weil die Regel absichtlich wechselt.

## Selbst entschieden
- Selbsterklärend: keine neue Karte, die Velo-Seite zeigt wie bisher «1 Tasche, 2 Flaschenhalter · Liter · Gramm».
- Der Inhalt eines Setups steht weiter auf «Mein Setup» («Ausrüstung n Teile»), nicht noch einmal im Kopf der Velo-Seite.

## Entscheide (eigene Datei `docs/decisions/widersprueche-jagd-7.md`)
- 29.12.2026: Noah, siehe oben.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge)
1. Packen bei einer Tour mit Velo: unter den Schritten steht «n Teile · kg mit Essen und Wasser», ohne Taschen.
2. Velo und Taschen (auf Packen) und die Velo-Seite sagen dasselbe, z. B. «1 Tasche, 2 Flaschenhalter».
