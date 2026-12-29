# Am Velo gemacht

PR 2750 (Schritt 1 von 2) · 29.12.2026 · Auftrag: Noah «1a, b und d, 2a, 3a, 4a, 5a b c» (Thread «Kette geölt schnell erfassen»)

## Was ist neu
- Das Fenster **«Am Velo gemacht»**: Kette geölt, Velo gewaschen, Dichtmilch nachgefüllt, Reifen gepumpt oder Etwas anderes (eigene Worte). Dann das Velo (das zuletzt gefahrene oben, vorgewählt), dann «Eintragen». Es schreibt wie die Knöpfe von Heute (Eintrag am Teil mit Datum und km, Wäsche in der Wäscheliste) und bietet «Rückgängig» an.
- Drei Wege hinein: «Neu» (Gruppe Velos, vor «Werkstattbesuch»), die Kachel **«Kette geölt»** als letzte Kachel von «Heute abhaken» (zählt in kein «x von y»), und die Suche: «kette» zeigt eine Zeile pro Velo (das zuletzt gefahrene zuerst).
- Die Meldung danach sagt, wann es zuletzt war (und wie viele km her), und bei der Kette «Nächstes Mal in etwa 150 km».
- Nachtragen: Heute, Gestern, Vor 2 Tagen oder ein anderer Tag (die km des Tages kommen aus dem Kilometerbuch). Bei der Kette freiwillig «Womit?» (Öl oder Wachs); die App merkt sich die Namen (bis zu fünf als Chips).
- «Etwas anderes» landet in `bike.jobs`; der Verlauf pro Velo zeigt es im zweiten Schritt (eine Liste aus Log und Verlauf).

## Was fällt weg oder rutscht tiefer
- nichts. «kette geölt gravel» in der Suche trägt weiter sofort ein.

## Selbst entschieden
- Hat Noah nur ein Velo, trägt ein Tipp auf die Arbeit sofort für heute ein (so wollte es Noah, 2a); Datum und Produkt gibt es dann nicht, dafür hilft «Rückgängig».
- Mehrere Velos: Das zuletzt gefahrene ist vorgewählt, der Hauptknopf «Eintragen» steht im festen Fuss (Regel «Nie abgeschnitten»), statt dass ein Tipp auf das Velo sofort speichert. So lassen sich Datum und Öl vorher noch ändern.
- Die Kachel in «Heute abhaken» ist die letzte, nur mit mindestens einem Velo, und zählt nicht mit (keine «x von y», kein Punkt im Menü «Plan»).
- Self-explaining-Prüfung: Die Seite Heute bekommt keinen neuen Block, nur eine Kachel im bestehenden Raster; das Fenster hat einen Satz als Titel und drei kurze Abschnitte; nichts wird schlechter.

## Entscheide (eigene Datei `docs/decisions/am-velo-gemacht.md`)
- 29.12.2026: Eine Aktion für alle Arbeiten am Velo, drei Wege hinein, immer nach dem Velo fragen.

## Stand im Plan (roadmap.md / vorhaben.md)
- Velopflege: Schritt 2 (Verlauf als eine Liste) folgt.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auf Heute die letzte Kachel in «Heute abhaken» tippen («Kette geölt»): das Fenster öffnet mit der Kette gewählt, das zuletzt gefahrene Velo oben.
2. «Eintragen» tippen: unten steht die Meldung mit «Zuletzt vor … Tagen» und «Nächstes Mal in etwa 150 km»; «Rückgängig» nimmt es zurück.
3. «Neu» › «Am Velo gemacht» › «Etwas anderes»: der Hauptknopf bleibt grau, bis du Wörter tippst.
4. Suche öffnen, «kette» tippen: eine Zeile pro Velo.
