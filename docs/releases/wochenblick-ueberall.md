# Wochenblick überall

PR #<Nummer> · 09.12.2026 · Auftrag: Noah «1a 2a 3a 4a» (Navigations-Test, Verbesserung 4a; Thread «Täglichen impeccable-Test um 4:40 einrichten»)

## Was ist neu
- «Wochenrückblick» heisst in allen deutschen Texten «Wochenblick»: die Heute-Karte («Wochenblick · Sonntag/Montag»), das Fenster «Dein Wochenblick», die Prüfschritte der Hilfe und des Handbuchs, das Vorlagenfeld (acht Texte in `src/lib/i18n/de/`).
- Die Suche findet «Wochenrückblick» weiter als alten Namen (`altenamen.js`).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Nur Texte, die die Person sieht; Kommentare im Code, Testtitel und Dateinamen heissen weiter «Wochenrückblick».
- Der «Wochenrückblick» im Kursblick (die Wochenzahlen der Kurse) ist ein anderes Ding und bleibt.
- `docs/namen.md` Zeile 86 sagt jetzt, dass auch Karte, Fenster und Handbuch so heissen (Noah «4a»). Kein Test hat den alten Text geprüft, keiner wurde angepasst.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- keine neuen (Noahs «4a» steht im Auftrag)

## Stand im Plan (roadmap.md / vorhaben.md)
- Menü klarer machen: kleine Nacharbeit; nichts im Plan ändert sich.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Am Sonntag (oder in der Testkopie mit Sonntag) Heute öffnen: die Karte heisst «Wochenblick · Sonntag».
2. Handbuch öffnen: kein «Wochenrückblick» mehr in den Schritten der Woche.
