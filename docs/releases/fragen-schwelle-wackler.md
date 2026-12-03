# Fragen aus deinen Daten: der Test tippt den Schwellenwert so, dass ein verlorener erster Versuch ihn nicht sperrt

PR #2023 · 03.12.2026 · Auftrag: Meldung des Bündlers (fragen-aus-daten.spec.js:401 zweimal im ersten Lauf rot, im Wiederholen grün; PR 2006)

## Was ist neu
- Nichts Sichtbares geändert, nur der Test `tests/e2e/fragen-aus-daten.spec.js` («a higher threshold keeps the rule quiet»).
- Ursache: Die Seite «Abfragen» verwirft eine Änderung still, solange ihre Daten noch nicht geladen sind (`saveD` gibt dann nichts zurück). Der Test hatte dafür schon eine Schleife («nochmal tippen»), aber ein `change` kommt nur, wenn sich der Wert ändert: stand «12» schon im Feld, tat das nochmalige Tippen von «12» nichts, und alle weiteren Runden blieben leer, bis die 20 Sekunden um waren. Lokal nachgestellt: 1 von 24 Läufen rot bei voller CPU-Last.
- Behebung: Jede Runde geht über einen anderen Wert (erst «11», dann «12»), so dass in jeder Runde wirklich eine Änderung kommt. Dieselbe Anforderung, keine längere Frist.
- Lokal: bei voller CPU-Last (6 Worker plus 4 Dauerläufer) 48 von 48 grün.
- `docs/wackelliste.md`: neue Zeile «stabil».

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Nur der Test geändert. Die eigentliche Lücke in der App (eine Eingabe in den ersten Sekunden geht verloren, weil die Felder vor den Daten da sind) ist selten und wird hier nicht angefasst; Vorschlag für den Besitzer der Seite: die Felder erst freigeben, wenn die Daten geladen sind.
- Keine Entscheidungsdatei und kein Neuigkeiten-Eintrag: keine neue Regel, keine App-Änderung.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.
