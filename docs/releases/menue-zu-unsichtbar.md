# Material: ein geschlossenes Menü nimmt keinen Platz ein (Reparatur)

Auftrag: Reparatur mit Vorrang aus dem Nachtlauf 20.12.2026 (Koordinator), Thread «Unbenutztes Material nach Touren erkennen»

## Was ist neu
- Nichts Sichtbares. Das geschlossene Menü «Ansicht» in Material (und das Menü «…») ist jetzt ganz ausgeblendet (`.gmore:not([open]) > .gmenu { display: none }` in `src/pages/Gear.svelte`).

## Warum
- Chrome legt den Inhalt eines geschlossenen `<details>` inzwischen trotzdem an (`::details-content` mit `content-visibility: hidden`). Diese Hülle wird dann der Bezugsrahmen des Menüs, und das unsichtbare Menü «Ansicht» lag am Handy (390 px) bis 407 px breit, also neben dem Bildschirm. Die Seitenprüfung (`tests/e2e/gesamttest/pages.spec.js`, «off screen: button Sortieren und filtern») wurde darum rot für `gear`, `gear-wishlist` und `gear-item`. Geöffnet passte das Menü immer.

## Wächter-Stand
- `tests/handy-dichte-basis.json`, `#/gear@390`: Wörter 118 → 101, Leerzeilen 16,5 % → 18,7 %, halbleere Zeilen 18,1 % → 12,6 %.
- `#/gear@330`: Wörter 116 → 89, Leerzeilen 17,6 % → 23,6 %, halbleere Zeilen gleich (12,6 %).
- Grund: Der Wächter zählte den Text des geschlossenen, unsichtbaren Menüs «Ansicht» als Wörter und als «Tinte» in sonst leeren Zeilen mit (er hatte wegen `::details-content` einen Platz am ersten Bildschirm). Geprüft: Das Bildschirmbild von Material ist bei 330 und 390 px mit und ohne die Reparatur Pixel für Pixel gleich. Die Seite ist also nicht lockerer geworden; die neuen Zahlen sind die echten. Nur diese zwei Zeilen geändert, kein Test gelockert.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Reparatur in der App, nicht im Test: Ein geschlossenes Menü soll keinen Platz und keinen Rahmen haben. Prüfregel: nichts Sichtbares ändert sich, nichts ist schlechter.

## Prüfschritte
1. Material am Handy öffnen, «Ansicht» tippen: Ansichten und «Sortieren und filtern» öffnen unter der Suche.
2. Nochmals tippen: Menü zu, die Seite verrutscht nicht seitlich.
