# Zugeklappte Zeilen haben überall einen Pfeil

- **07.12.2026, Noah «Freigeben»** (better-interface-Karte im Thread «impeccable täglich», Fund B-01): auf 10 Seiten gab es 19 zugeklappte Zeilen ohne Pfeil. Überall wird die bestehende Zeile mit Pfeil verwendet, vor allem im Baustein `ErscheintWenn`. Eigener PR, vorher Bilder.
- **Umsetzung:** ein Baustein `KlappZeile` (`lrow` plus `ChevronRight`), in jede Stelle eingesetzt, wo das nackte `<summary>` keinen Pfeil zeigte. Ein Wächter (`klappzeilen-waechter.spec.js`) hält es so.
- **Abgelehnt:** eine globale Regel `summary::after` (verdoppelt die vorhandenen Pfeile) und `lrow` mit seinem Seitenrand (Zeilen in Karten würden einrücken).
