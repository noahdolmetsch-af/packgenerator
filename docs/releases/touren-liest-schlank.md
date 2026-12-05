# Touren liest die Aktivitäten schlank (Tempo)

PR (Nummer steht im PR) · 05.12.2026 · Auftrag: Noah 05.12.2026 «app schneller machen» (Thread «App doppelt so schnell machen»)

## Was ist neu
- **Nichts Sichtbares geändert, nur das Lesen auf Touren.** `Trips.svelte` las für die Liste «Alle Aktivitäten» die ganze Tabelle `activities` (rund 36 MB bei Noahs 1'449 Aktivitäten, 90 % davon Rohkurven einer Fahrt). Neu liest sie die Zusammenfassung `activitiesLite` (`loadActsLite` in `src/lib/review/actdata.js`, dieselbe geteilte Lesung wie die anderen Listen). Geprüft: die Liste braucht nur kleine Felder (Km, Zeit, Zonen-Zeiten, Bestwerte, Streckenlinie `line`, eigene Werte `own`), keine der Rohkurven (`ser`, `prof`, `segs` …); `tourRows`, `ftpEstimate`, `stravaOfTrip`, `linesOf` lesen keine davon. Die Seite einer einzelnen Fahrt liest weiter die ganze Zeile.
- **Gemessen** (Handy 390 × 4, Noahs Backup vom 1.12. nur privat, echter Build, Stand ohne Änderung im selben Lauf, zwei Paare abwechselnd): Touren öffnen, erster Besuch, Blockierzeit 2.6 / 2.3 s → 1.0 / 1.2 s, der längste einzelne Ruckler 2.2 / 1.4 s → 0.4 / 0.5 s; zweiter Besuch 1.3 / 0.2 s → 0.5 / 0.3 s (streut stark). Computer unauffällig (0.3 s).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Keine neue Funktion, daher keine Fertig-Regel-Teile; keine Bilder (nichts Sichtbares).
- Nur Touren. Weitere Leser der ganzen Tabelle (`review/Hub.svelte`, `touren/titel.js`, `ExpectCard.svelte`, `paesse/Paesse.svelte`, die Tour-Seite `touren/tourdata.js`) bleiben unverändert; die Tour-Seite braucht die Kurven. Die vier anderen prüfe ich als nächstes einzeln.
- Keine Änderung an Daten oder Schema: nur die abgeleitete Tabelle wird gelesen, nie geschrieben (eine schlanke Zeile kann nicht in `activities` zurückgeschrieben werden, `actlite.js`).

## Entscheide (eigene Datei `docs/decisions/touren-liest-schlank.md`)
- 05.12.2026: Listen lesen die Zusammenfassung, nur die Seite einer Fahrt die ganze Zeile.

## Stand im Plan (roadmap.md / vorhaben.md)
- Tempo «so schnell als möglich»: Touren erledigt; offen: Funktionskatalog (`#/features`, 2–3 s am Handy), die vier anderen Leser, spätes Nachrechnen auf Heute (Handy).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. «Touren» öffnen: die Liste der Aktivitäten zeigt dieselben Zeilen, Kilometer und Zonen wie vorher, die Streckenlinien sind da.
2. Eine Aktivität öffnen: ihre Seite zeigt weiter die Höhen- und Pulskurven.
