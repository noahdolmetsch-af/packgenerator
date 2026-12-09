# Zwei Links heissen «Wochenblick» wie die Seite

PR #2243 · 09.12.2026 · Auftrag: Noah «jetzt: gesamt navigationstest, kleine fehler direkt beheben» (Thread «Täglichen impeccable-Test um 4:40 einrichten», Gesamt-Navigationstest 09.12.)

## Was ist neu
- «Zurück zum Wochenrückblick» (Seiten «Beobachtung» und «Wochen-Detail») heisst «Zurück zum Wochenblick».
- «Wochenrückblick ansehen» (Hinweis nach dem letzten Wochenziel) heisst «Wochenblick ansehen».
- Beide führen auf die Seite Auswerten › Wochenblick; der Menü-PR (PR 2198) hatte beschlossen, dass «Wochenblick» für Reiter, Seite und Links gilt, diese zwei Links waren übersehen worden.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Nur die zwei Linktexte. Die Heute-Karte «Wochenrückblick», das Fenster «Dein Wochenrückblick» und das Handbuch bleiben, wie sie sind (Noah 08.12.: die Karte bleibt); ob sie auch «Wochenblick» heissen, geht als Frage an Noah.
- Die Tests lesen den Text über `T('Back to the week in review')`; es musste kein Test angepasst werden.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- Menü klarer machen: kleine Nacharbeit aus dem Gesamt-Navigationstest; nichts im Plan ändert sich.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auswerten › Wochenblick öffnen, eine Beobachtung öffnen (`#/flow/review/obs`): der Link oben heisst «Zurück zum Wochenblick».
2. Ein Wochenziel-Fenster mit allen Zielen erreicht: der Hinweis heisst «Wochenblick ansehen» und führt auf Auswerten › Wochenblick.
