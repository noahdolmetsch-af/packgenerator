# Erledigtes als «nicht gemacht» markieren

23.12.2026 · Auftrag: Noah «1d 2a 3a 4a» (Thread «Erledigtes als «nicht gemacht» markieren»)

Noah 23.12.2026 04:58: «Erledigte Skitouren und andere Aktivitäten als «nicht gemacht» markieren an allen möglichen Stellen.» (Anlass: das Bild der Karte «Diese Woche» auf Aktiv mit Haken bei Rennen indoor, Skitour und Filzball.) Die Fragen stellte der Thread vor dem Bau, wie Regel 3 es verlangt.

**Noahs Wahl «1d 2a 3a 4a» (05:02):**

1. **Was «nicht gemacht» tut (d):** bei Touren «Nicht gefahren» (`skipped`, die Antwort «Nein» der Frage «Bist du gefahren?»), bei allem anderen nimmt es den Haken weg, immer mit Rückgängig. Es gibt keinen grau durchgestrichenen Zwischenzustand.
2. **Wo (a):** ein Punkt «Nicht gemacht» im ⋯ jeder erledigten Sache, überall wo sie steht (`notdone` in `src/lib/ui/itemverbs.js`, nach «Ausblenden», vor «Löschen»).
3. **Wochenzahl (a):** die Einheit bleibt im Wochenplan und zählt nicht als erledigt, aus «7 von 12» wird «6 von 12».
4. **Strava und Uhr (a):** auch diese lassen sich als «nicht gemacht» markieren: die Aufzeichnung bleibt in den Daten, zählt aber nirgends mit.

**Wie es umgesetzt ist:** `src/lib/flow/nichtgemacht.js` (Haken, Strava, Uhr), `src/lib/trip/nichtgefahren.js` (Touren). Es wird nichts Neues gespeichert ausser einem Feld `notDone` an einer Strava-Aktivität (nicht indiziert, kein Schema-Wechsel, bleibt beim neuen Abruf erhalten, `KEEP`); die Uhr nutzt die schon bestehende Liste «Nicht zählen» (`fitbit.ticked`).

**Grenze, offen gesagt:** Eine Strava-Aktivität, die als «nicht gemacht» gilt, zählt in jeder Einheit, Wochenzahl, Serie und Liste nicht mehr (`einheiten.js`, `abgeschlossen.js`). Kilometerstände der Velos und Summen in Auswerten, die Strava-Fahrten direkt lesen, sehen sie weiter. Wenn das stört, kommt es als eigene Frage.
