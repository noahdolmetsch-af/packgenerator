# Widersprüche-Jagd, Runde 2: Antworten auf die Fragen

27.12.2026 · Noah «1a 2b 3b» (Thread «Widersprüche auf der ganzen Live-Seite finden und beheben»)

- **1a:** Bei einer Tour mit vergangenem Datum, die noch fragt «Hat sie stattgefunden?», heisst der Hauptknopf so und bringt die Frage ins Bild (`mainStep` mit `asks`, `showQuestion`). Grund: «Diese Tour ist noch geplant» und «Weiter zum Rückblick» widersprachen sich.
- **2b:** Es soll nur noch eine Tour-Ansicht geben; der **Tour-Pfad** (`#/trips/pfad`, «Schritt 1 von 4») fällt weg, die Tour-Seite mit Reitern bleibt (Noahs Wahl auf der Karte). Gebaut wird das in eigenem PR **nach** dem Merge der Änderung zur abgesagten Tour (Thread «Planungsseite zeigt falsche Tour reparieren», PR 2707 und folgende), damit nicht an denselben Dateien gearbeitet wird; vorher Bilder an Noah.
- **3b:** «Was war dabei» einer Tour, die noch nicht gefahren ist (voraus, unterwegs, Datum vorbei ohne Antwort), zeigt die Liste als **Vorschau** und heisst «Was wird dabei sein»; abgesagte Touren macht der andere Thread ruhig.
- **Aufteilung mit dem Thread «Planungsseite zeigt falsche Tour reparieren»:** er baut alles zur abgesagten Tour («Fällt aus»), dieser Thread den Hauptknopf bei «Datum vorbei», die Vorschau und später den Wegfall des Tour-Pfads.

## Runde 3: Zahlen, Heute und Woche (Noah «4 weiter»)
27.12.2026 · Noah «4 weiter» (Thread «Widersprüche auf der ganzen Live-Seite finden und beheben»)

- **Fund A (Fehler, repariert):** Der Hinweis «über dem Wochenplan» (`over`) zeigte auf Woche und Woche planen eine leere Zeile mit Symbol: sein Zweig stand in `subOf` statt in `hintText` (`src/lib/woche/words.js`, seit der Datei-Anlage in PR 2652). Zugleich griff `subOf` auf `h` zu, das dort nicht existiert. Test `tests/woche-hinweis-ueber.test.js` (rot vorher, grün nachher).
- **Fund B (Widerspruch, als Frage an Noah, nicht gebaut):** Zwei «übliche Woche»: Woche und Woche planen nennen «6 h 37» (Mitte der letzten vier ganzen Wochen, `usualWeekMins` in `src/lib/training/wiemeistens.js`, Entscheid «Woche planen einfacher» 07.12.2026), Heute und Auswerten nennen «7 h 55» (Mitte der bis zu 50 Wochen davor, `weekrhythm.js`).
- **Fund C (Widerspruch, als Frage an Noah, nicht gebaut):** Kopf von Woche sagt «1 Velo-Arbeit offen» (zählt einen Vorschlag mit, `sums.bike` in `src/lib/woche.js`), das Wochen-Abschluss darunter «nichts: keine offene Aufgabe oder Velo-Arbeit» (zählt nur eigene Einträge, `weekClose`).
- **Fund D (Beschriftung, Kleinigkeit):** «Letzte Woche: … 159 km» (alle Fahrten) und «8.6 km Velo, −104.5 km zur Vorwoche» auf Heute (nur Velo, Vorwoche 113.1 km) nennen nicht, was sie zählen.

### Noahs Antworten (27.12.2026 «1b 2b 3a»)
- **1b:** Woche und Woche planen behalten die Rechnung der letzten vier Wochen und **sagen es**: «Mehr als deine letzten vier Wochen (6 h 37)», «Deine letzten vier Wochen: … (die Mitte davon)». «Deine übliche Woche» (Heute, Auswerten) bleibt die Mitte von bis zu 50 Wochen.
- **2b:** Das Wochen-Abschluss nennt die nicht eingeplanten Velo-Arbeiten («1 Velo-Arbeit noch nicht eingeplant», `weekClose` mit `ideas`); der Kopf von Woche zählt sie weiter als «Velo-Arbeit offen».
- **3a (ersetzt durch die Antwort unten):** Beschriftung der Kilometer. Beim Nachrechnen zeigte sich, dass die Zahlen selbst verschieden sind (Woche 159 km mit einer von Hand eingetragenen Fahrt von 46 km, Heute und Auswerten 113.1 km Velo ohne sie, `weekcalc.js` zählt Dateifahrten und Strava, nicht die Hand-Fahrten des Kilometerbuchs); darum noch nicht gebaut, Rückfrage an Noah.

### Noahs Antwort zur Rückfrage (28.12.2026, Karte «Sollen von Hand eingetragene Velo-Fahrten in den Wochen-Kilometern mitzählen?»)
- **«Ja, überall mitzählen»:** `weekCalc` zählt die von Hand eingetragenen Fahrten des Kilometerbuchs (`source: 'hand'`, gezählt) in die Velo-Kilometer und Höhenmeter der Woche, eine Rechnung für Heute, Auswerten und Woche. Eine Hand-Fahrt, die dieselbe ist wie eine Fahrt der Liste (gleicher Tag, ähnliche km), zählt einmal.
