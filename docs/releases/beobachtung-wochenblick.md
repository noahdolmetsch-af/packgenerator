# Beobachtung unter Wochenblick

PR #<Nummer> · 09.12.2026 · Auftrag: Noah «1a 2a 3a 4a» (Navigations-Test, Verbesserung 3a; Thread «Täglichen impeccable-Test um 4:40 einrichten»)

## Was ist neu
- Die Seiten «Beobachtung» (`#/flow/review/obs`) und «Verlauf und alle Zahlen» (`#/flow/review/tile`) gehören zu Auswerten › Wochenblick: der Ort «Auswerten» und der Chip «Wochenblick» leuchten, der Pfad heisst «Auswerten › Wochenblick › Beobachtung». Vorher stand «Woche › Beobachtung», «Woche» leuchtete und der Link zurück sprang nach Auswerten.
- Die Adressen bleiben (`LOOK_FLOW` und `woche.match` in `src/lib/nav.js`).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Auch die zweite Seite hinter einer Zahl («Verlauf und alle Zahlen») zieht mit, weil sie denselben Weg hat.
- Neuer Fall in `tests/aktiv-bereich.test.js`; kein Test gelockert.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- keine neuen (Noahs «3a» steht im Auftrag)

## Stand im Plan (roadmap.md / vorhaben.md)
- Menü klarer machen: kleine Nacharbeit; nichts im Plan ändert sich.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auswerten › Wochenblick, bei einer Beobachtung «Alle Zahlen dahinter» tippen: Auswerten leuchtet, der Pfad heisst «Auswerten › Wochenblick › Beobachtung».
2. Im Pfad «Wochenblick» tippen: zurück bei der Woche.
