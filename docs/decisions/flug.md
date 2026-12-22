# Flug über die Tour: 3D-Kameraflug entlang der Route

- 21.12.2026, Noah: «Flyover für geplante Skitour, damit ich eine Vorstellung von der Route habe. Ist das möglich?» und «Und auch für alle anderen Touren (gemacht und geplant) also MTB etc». Vier a/b/c/d-Fragen, Noahs Antwort **«1b 2a 3c 4a»**:
  1. **1b** Die Kamera fliegt automatisch vom Start zum Ziel (Play, Pause, Tempo, Schieber); eine Skitour fliegt hinauf und auf derselben Linie wieder hinunter; die Linie ist nach Steilheit gefärbt.
  2. **2a** Der Knopf «Route überfliegen» steht auf jeder Tourenseite mit Route (geplant: Routenkarte; gemacht: Rückblick), auf der Seite einer Skiroute in den Vorschlägen und in «Skitour planen».
  3. **3c** Umschalter Karte / Luftbild (swisstopo; ausserhalb der Schweiz nur die freie Vektorkarte von OpenFreeMap).
  4. **4a** Der Flug braucht Internet (wie die Kartenvorschau heute); keine Offline-Ablage des Geländes.
- Alles gratis und ohne Schlüssel: Gelände aus den offenen «Terrain Tiles» (AWS, Terrarium-Kodierung, ganze Welt), Karte und Luftbild von swisstopo (OGD, «© swisstopo»), die 3D-Karte ist MapLibre (schon im Projekt, lädt erst beim ersten Flug).
- Nie eine Wertung: die Farbe der Linie ist eine Zahl aus dem Höhenmodell mit Legende (Ski: Neigung des Geländes unter der Linie, Klassen wie «Steilheit der Route»; sonst Steigung der Strecke in Prozent), ein Satz unter dem Bild sagt es; bei Skitouren steht dabei, dass Lawinengefahr, Gelände und Wetter vor Ort beurteilt werden.
- Aufbau: `src/lib/flug/` (`dem.js` Kacheln und Höhen, `plan.js` Linie, Steilheit und Kamera, `FlugFenster.svelte`, `FlugKnopf.svelte`), Test `tests/flug.test.js`.
- Offen als eigener Schritt: eine Färbung der gemachten Touren nach deinem Tempo oder Puls im Flug; der Flug für Strava-Aktivitäten ohne Tour.
