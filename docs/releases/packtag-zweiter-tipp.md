# Packtag: Ein schneller zweiter Tipp auf eine andere Zeile zählt

PR #2063 · 05.12.2026 · Auftrag: Nachtlauf 05.12.2026, Fund 2 (Koordinator-Auftrag an den Thread «Packen nach Taschen am Bike ausbauen»)

## Was ist neu
- Auf dem Packtag haken zwei schnelle Tipps (unter 0,4 Sekunden) auf zwei verschiedene Zeilen jetzt beide ab. Vorher zählte der zweite nicht, wenn er auf der gleichen Stelle des Bildschirms landete wie der erste (`src/lib/pack/PackDay.svelte`, `tick()`).
- Ein Doppeltipp auf dieselbe Zeile (unter 0,4 Sekunden) hakt sie weiter nur einmal ab und wählt sie nicht gleich wieder ab (B3, B4, B6 bleiben).

## Was fällt weg oder rutscht tiefer
- nichts. Die Prüfung «gleiche Stelle auf dem Bildschirm (40 px)» entfällt; es zählt nur noch «dieselbe Zeile».

## Selbst entschieden
- Ursache: Seit v0.30.2 bleiben die Zeilen stehen, solange die Tasche offen ist, ein Doppeltipp trifft also immer dieselbe Zeile. Die alte Stellen-Prüfung (v0.30.1) stammte aus der Zeit, als die abgehakte Zeile wegrutschte. Sie hielt zwei Tipps auf verschiedene Zeilen für einen, sobald das Handy (oder der Test) die Seite so verschob, dass die nächste Zeile an die Stelle des ersten Tipps kam. Gefunden mit einem Wegwerf-Test, der die Stelle jedes Tipps ausgab (408 und 407 px).
- Kein Test gelockert: `S2b` im Gesamttest bleibt unverändert und ist jetzt grün. Die Tests B4/B3 und B6 (`packday-tap.spec.js`) bleiben unverändert.
- Keine Entscheid-Datei: kein neuer Entscheid von Noah, nur die Reparatur eines Fehlers.

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Packtag einer Tour öffnen, auf die erste offene Zeile tippen und gleich danach auf die nächste: Beide sind abgehakt.
2. Eine Zeile schnell zweimal hintereinander antippen: Sie ist einmal abgehakt.
