# Menü-Symbol markiert die Seite

PR #<Nummer> · 09.12.2026 · Auftrag: Noah «1a 2a 3a 4a» (Navigations-Test, Verbesserung 2a; Thread «Täglichen impeccable-Test um 4:40 einrichten»)

## Was ist neu
- Am Handy hat das Menü-Symbol neben «PG» einen Ring, solange die offene Seite nur über das Menü-Blatt erreichbar ist: Wetter, Favoriten, Kursblick, Hören, Hilfe und Funktionen (`menuHere` in `src/lib/nav/menumore.js`, gezeichnet in `src/App.svelte`).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Der Ring zeigt nur dort, wo kein Ort der Leiste und nicht «Ich» leuchtet; «Neue Gemeinden» gehört zu Touren und leuchtet dort schon in der Leiste (Noah nannte es nicht).
- Eine Seite, die auch in der Leiste leuchtet (Favoriten unter Heute), zeigt beide Markierungen.
- Neuer Test `tests/e2e/menue-markiert.spec.js` (Handy), kein Test gelockert.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- keine neuen (Noahs «2a» steht in `docs/decisions/menue-blatt-handy.md` unter dem Navigations-Test)

## Stand im Plan (roadmap.md / vorhaben.md)
- Menü klarer machen: kleine Nacharbeit; nichts im Plan ändert sich.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Am Handy Menü › Wetter öffnen: das Menü-Symbol hat einen Ring.
2. Heute oder Woche öffnen: kein Ring.
