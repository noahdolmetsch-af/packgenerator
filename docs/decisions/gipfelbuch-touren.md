# Das Gipfelbuch liest Touren und Aufnahmen

18.12.2026 · Auftrag: Noah «albispass wurde nicht erkannt - warum nicht. sicherstellen, dass das besser auch für vergangene touren funktioniert» (Thread «Albispass im Gipfelbuch erkennen»)

- Das Gipfelbuch findet Pässe und Gipfel nicht nur auf Strava-Aktivitäten und GPX-Dateien, sondern auch auf den eigenen Aufnahmen der App und auf der Strecke einer eintägigen Tour ab ihrem Starttag (dieselbe Regel wie Neuland, `pathSources` in `src/lib/gipfelkatalog.js`). Das gilt für vergangene Touren genauso.
- Vorrang bei mehreren Quellen für denselben Ort am selben Tag: Strava, Datei, Aufnahme, Strecke der Tour. Ein Ort an einem Tag ist ein Besuch.
- Nichts wird ohne Tipp ins Buch geschrieben. Mehrtägige Touren bleiben draussen.
- Grund: Der Albispass einer Neuland-Runde blieb «offen», weil Strava die Fahrt noch nicht gebracht hatte und das Gipfelbuch die Tour selbst nicht las.
