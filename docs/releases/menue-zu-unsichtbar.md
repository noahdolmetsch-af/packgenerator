# Material: ein geschlossenes Menü nimmt keinen Platz ein (Reparatur)

Auftrag: Reparatur mit Vorrang aus dem Nachtlauf 20.12.2026 (Koordinator), Thread «Unbenutztes Material nach Touren erkennen»

## Was ist neu
- Nichts Sichtbares. Das geschlossene Menü «Ansicht» in Material (und das Menü «…») ist jetzt ganz ausgeblendet (`.gmore:not([open]) > .gmenu { display: none }` in `src/pages/Gear.svelte`).

## Warum
- Chrome legt den Inhalt eines geschlossenen `<details>` inzwischen trotzdem an (`::details-content` mit `content-visibility: hidden`). Diese Hülle wird dann der Bezugsrahmen des Menüs, und das unsichtbare Menü «Ansicht» lag am Handy (390 px) bis 407 px breit, also neben dem Bildschirm. Die Seitenprüfung (`tests/e2e/gesamttest/pages.spec.js`, «off screen: button Sortieren und filtern») wurde darum rot für `gear`, `gear-wishlist` und `gear-item`. Geöffnet passte das Menü immer.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Reparatur in der App, nicht im Test: Ein geschlossenes Menü soll keinen Platz und keinen Rahmen haben. Prüfregel: nichts Sichtbares ändert sich, nichts ist schlechter.

## Prüfschritte
1. Material am Handy öffnen, «Ansicht» tippen: Ansichten und «Sortieren und filtern» öffnen unter der Suche.
2. Nochmals tippen: Menü zu, die Seite verrutscht nicht seitlich.
