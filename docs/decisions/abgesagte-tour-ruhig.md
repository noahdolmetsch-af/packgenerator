# Abgesagte Tour ruhig: eine Seite, «Wieder planen», Ausblenden oder Löschen

Noah 27.12.2026 19:04, Thread «Planungsseite zeigt falsche Tour reparieren», Antwort «1a 2a und b 3a 4a 5a» auf fünf Fragen:
1. **a** Ruhige Seite für eine abgesagte Tour: nur «Fällt aus» und «Wieder planen», auch auf der Tour-Seite, im Rückblick und bei «Was war dabei».
2. **a und b** Der Hauptknopf heisst «Wieder planen» (statt «Zur Startseite»); dazu «Archivieren oder löschen».
3. **a** «Was du hier tun kannst 43»: die Zahl fällt weg.
4. **a** Die Sprung-Chips («Route», «Zeit und Wetter», «Packen», «Essen und Licht») brechen am Handy in eine zweite Reihe um (ersetzt die gewischte Reihe vom 24.12.2026).
5. **a** Keine feste eigene Planungsseite pro Tour: die Reparatur (`docs/decisions/tour-eigene-adresse.md`) reicht.

## Befund (Noahs zwei Handy-Bilder)
Eine abgesagte Skitour («Fällt aus») zeigte noch Packliste mit «0 von 26», Rucksack-Check, Start-Check und den Titel «Letzte Tour»; der Hauptknopf hiess «Zur Startseite». Tour-Seite, Rückblick und «Was war dabei» sahen aus wie bei einer gefahrenen Tour (Widersprüche-Jagd 27.12.2026).

## Regel
- Eine Tour mit `skipped` zeigt auf Plan, Packen, Tour-Seite, Rückblick und «Was war dabei» die eine ruhige Seite `src/lib/trip/SkippedTour.svelte` und sonst nichts: Titel, «Fällt aus» mit Datum, der Grund (`ReasonPick`), «Wieder planen», «⋯».
- «Wieder planen» setzt `skipped` und `archivedAt` zurück; Packliste, Checks und Rückblick waren die ganze Zeit gespeichert.
- «⋯» hat die Verben der App: «Ausblenden» (wie «Archivieren» auf Heute: `archivedAt`, mit Rückgängig) und «Löschen» (Fenster `deleteFlow`, mit Rückgängig).

## Selbst entschieden
- «Archivieren» heisst im Menü «Ausblenden», wie überall in der App (Regel «Jedes Ding hat ein ⋯»); der Text im Menü sagt, was es tut.
- Eine Tour, die nachträglich auf «Nicht gemacht» gestellt wurde und einen gespeicherten Rückblick hat, zeigt ebenfalls die ruhige Seite; der Rückblick bleibt gespeichert und kommt mit «Wieder planen» zurück.
- Der Tour-Pfad (`#/trips/pfad`) bleibt unverändert; er fällt in einem eigenen Umbau weg (Noah «2b» in der Widersprüche-Jagd, anderer Thread).

## Handy-Dichte-Wächter (Folge von 4a)
- Zweireihige Chips schieben Inhalt nach unten: auf `#/pack@390` stehen auf dem ersten Bildschirm 84 statt 97 Wörter. Das ist Noahs Wahl «4a» (nichts wird mehr abgeschnitten), darum wurde nur dieser eine Eintrag in `tests/handy-dichte-basis.json` angepasst (`woerter` 97 → 84, `halb` 0.159 → 0.143).
- Die Chips füllen ihre Reihen (`flex: 1 1 auto`), damit keine halbleere Zeile entsteht.
