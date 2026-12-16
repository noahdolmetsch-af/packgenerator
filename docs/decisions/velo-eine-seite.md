# Eine Velo-Seite pro Velo

13.12.2026, Noah «1a 2b 3a 4a 5a» 14:41 auf den kompletten Navigationstest (Thread «App vereinfachen: kompletter Navigationstest»); Vorschlag 4 geht an diesen Thread («4-6 in einem thread», Noah 13.12.2026 17:52).

1. **Befund:** Ein Velo steht an sechs Stellen (Meine Velos, Pflege, Verschleiss, Mein Setup, Werkstatt, Mappe, dazu die Garmin-Seiten); Velos und Material hat keinen Weg nach Woche oder Heute.
2. **Entscheid (2b):** Eine Zeile mit fünf Reitern, «Pflege · Verschleiss · Setup · Werkstatt · Mappe», steht auf den Ansichten des einen Velos (`src/lib/bikes/VeloReiter.svelte`). Jede Ansicht behält ihre Adresse; das gewählte Velo wird in jede Adresse mitgenommen.
3. **Nichts geht verloren (4a, «alte Adressen bleiben»):** Pflege und Werkstatt als Übersicht über alle Velos bleiben, ebenso die Garmin-Seiten, die Ausstattung und alle Unterseiten der Pflege. Die Reiterzeile erscheint nur, wo ein Velo gewählt ist.
4. **Nicht in diesem Schritt:** «Weiter zu» von der fälligen Kette zur nächsten Fahrt gehört zu Vorschlag 1 (`src/lib/nav/weiter.js`, Navigationstest-Thread).
