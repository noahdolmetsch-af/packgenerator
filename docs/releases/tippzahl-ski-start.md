# Tipp-Wächter: Skitouren führt immer mit der festen Adresse zum Start-Check

PR folgt · 14.12.2026 · Auftrag: Reparatur mit Vorrang (Koordinator 14.12. 16:33: PR 2385 und 2387 am Handy rot, `tests/e2e/tippzahl.spec.js` meldet `#/ski/start`). Kein Test wird gelockert, `TAP_GAPS` wächst nicht.

## Was ist neu
- `src/pages/ski/SkiHome.svelte`: Die Zeile «Start-Check am Parkplatz» auf der Skitouren-Seite führte bei einer geplanten Tour zu `#/ski/start/<Tour>`, sonst zu `#/ski/start`. Der Tipp-Wächter zählt nur die feste Adresse `#/ski/start` als Seite der Funktion «Start-Check»; je nach Testdaten war die Seite deshalb mal nah (drei Tipps), mal fern. Seit PR 2356 (die Adresse stand nicht mehr in `TAP_GAPS`) wurde das rot. Die Zeile führt jetzt immer zu `#/ski/start`.
- Dieselbe Seite wählt dort selbst die richtige Tour: die von heute, sonst die nächste geplante (`SkiStart.svelte`, dieselbe Regel wie `nextSkiTrip`). Für den Alltag ändert sich nichts. Ein Unterschied nur, wenn heute eine schon abgeschlossene Tour liegt: dann zeigte der Link bisher die nächste Tour, die Seite zeigt jetzt die von heute (der Start-Check dient trotzdem dem, der heute losgeht).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Die Alternative «`#/ski/start` wieder in `TAP_GAPS` oder in `TAP_GAPS_BY_DATA`» ist verworfen: die Liste darf nur kürzer werden (`tests/tippzahl.test.js`).
- Selbsterklärend-Prüfung: gleiche Zeile, gleicher Text, nichts überladen, nichts schlechter.
