# Die App liest die Velo-Fahrten beim Start nur noch einmal (Tempo, Paket 3)

PR folgt · 30.11.2026 · Auftrag: Noah 30.11.2026 «Tempo-Pakete: Datenbank beim Start … fortfahren» (Thread «App doppelt so schnell machen», Ziel «schneller, so schnell als möglich»)

## Was ist neu
- **Nichts Sichtbares geändert, nur das Lesen beim Start.** Das Zählen der Datenbank-Zugriffe beim Start (Noahs Backup, privat, Handy 390 × 4) zeigte: die Liste der Velo-Fahrten (`activitiesLite`, Art «bike», rund 1400 Einträge) wurde achtmal einzeln gelesen (zusammen 11'144 Zeilen, rund 1.05 s Zugriffszeit). Neu gibt es `liteKind(db, 'bike')` in `src/lib/actlite.js`: die Zusammenfassung wird einmal gelesen und geteilt (8 s statt 1.5 s), jeder Aufrufer bekommt eine eigene Liste.
- Umgestellt: Datenmeilensteine (`flow/data.svelte.js`), Kilometerbuch (`kmbook.js`, `bikeActs`) und Velo-Griff (`veloimgriff.svelte.js`). Gleiche Zeilen wie der Lesezugriff über den Index (Test in `tests/actlite-live.test.js`).
- Die gemeinsame Lesung endet bei jeder Änderung an `activities` oder `activitiesLite` (wie bisher) und neu auch, wenn Dexie eine Änderung von einem anderen Tab meldet (`storagemutated`).
- **Gemessen** (Handy 390 × 4, CPU-Profil der ersten 28 s, Referenz-Bau von main im selben Lauf, 3 Läufe je Seite, abwechselnd): Zugriffszeit auf die Zusammenfassung 1.4 s → 0.2 s (14 + 8 Lesungen → 20 Lesungen mit zusammen 1467 statt 15'500 Zeilen). Gesamtarbeit des Hauptthreads 15.2 / 15.7 / 16.7 s → 14.3 / 15.5 / 15.6 s (rund 5 %, innerhalb der Schwankung); die Speicheraufräumzeit (GC) sinkt in allen Läufen um etwa 190 ms (900–940 → 710–750 ms). Spürbar schneller wird «Heute» damit nicht, es ist wieder ein kleiner Baustein.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Keine neue Funktion, daher keine Fertig-Regel-Teile; keine Bilder (nichts Sichtbares).
- Die Lesung in `race/prep/Build.svelte` (Arten «bike» und «ride», andere Reihenfolge) und die Lesung nach Tag in `flow/data.svelte.js` bleiben unverändert.
- Keine Änderung an Daten oder Schema (nur die abgeleitete Tabelle wird gelesen); Test mit Noahs Backup-Kopie im privaten Profil.

## Entscheide (eigene Datei `docs/decisions/datenbank-lesen-teilen.md`)
- 30.11.2026: mehrere Leser derselben Art teilen eine Lesung (`liteKind`), statt je einen Index-Zugriff.

## Stand im Plan (roadmap.md / vorhaben.md)
- Tempo «so schnell als möglich»: Paket 3 (Datenbank beim Start) mit diesem PR ein erster Teil; offen: Kilometerbuch-Zeiger (ca. 0.8 s), Touren (34 Lesungen, ca. 0.4 s), Paket 4 (späte Fitbit-Zeile, `#/features`).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. App ganz schliessen und neu öffnen: Heute zeigt Woche und Kilometer wie vorher.
2. Eine Fahrt in «Training» ändern (zum Beispiel «nicht zählen»): «Heute» und «Velos» zeigen die neuen Kilometer sofort.
