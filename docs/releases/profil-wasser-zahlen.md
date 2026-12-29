# Das Profil nennt den nächsten Brunnen

**Was sich ändert (Noah 29.12.2026 «1a 2a 3a 4a 5a», hier 1, 2 und 5; best practice wie Strava und komoot):**
- **1** Die Zeile unter dem Höhenprofil nennt ab der Zeigestelle den nächsten Brunnen: «nächster Brunnen in 12 km · +240 m · ca. 50 min». Die Zeit kommt aus dem Tempo der Tour (`tourPace`, dieselbe Regel wie die Fahrzeit der Karte).
- **2** Die längste Strecke ohne bekannten Brunnen steht als Zeile in «Brunnen und Velo-Werkstätten an der Strecke» und als orange gestreiftes Band am unteren Rand des Profils (gestreift, damit es nicht wie eine Steigungsfarbe aussieht) (Legende unter «Farben und Zoomen»). Die Rechnung gibt es nur an einer Stelle: `waterGap` ist von `vorschlaege/rast.js` nach `map/profilkarte.js` gezogen, `dryStretch` nutzt es.
- **5** Ein gezoomtes Stück nennt neben km und Höhenmetern auch «Ø +3,2 %» und «ca. 1 h 20 Fahrzeit».

**Was fällt weg:** nichts.

**Selbst entschieden:**
- Die Zeile «längste Strecke» erscheint erst ab 15 km und nur, wenn mindestens ein Brunnen bekannt ist. Ohne Brunnen sagt die Karte schon «Nichts gefunden».
- Die Zeit steht nur, wo die Tour ein Tempo hat (Planen). Bei anderen Profilen (Rennen, Vorschläge) stehen km und Höhenmeter ohne Zeit.
- Die Seite erklärt sich selbst, nichts ist überladen, nichts ist schlechter.

**Prüfschritte:** siehe `src/lib/news/profil-wasser-zahlen.js`.
