# Ein «Als Nächstes» pro Tour

Noah 30.11.2026 («1a» im Gesamttest UX, Fund 1: dieselbe Tour sagte an vier Orten «Weiter mit Route», «Prognose holen», «Weiter: Kleider», «Weiter zu Packen»); Thread «Packen nach Taschen am Bike ausbauen».

- 1a: Eine Stelle im Code bestimmt «Als Nächstes» einer Tour: die erste offene Zeile des Tour-Pfads (`src/lib/tourpfad/stand.js`, über `meineTour` und `tourNext` in `src/lib/tourpfad/naechstes.js`). Heute «Meine Tour», Touren › Packen (Karten) und der Hauptknopf auf der Tour-Seite zeigen denselben Knopf mit demselben Text («Weiter mit …»).
- Die zweite Tourkarte auf Heute («Prognose holen») fällt mit dem Heute-Umbau weg (Heute-Prototyp-Thread).

Ersetzt: «Weiter: Kleider» (Packen-Karten, Entscheid 22.11.2026 «4a») und «Weiter zu Packen» (Hauptknopf der Tour-Seite, Übergänge 1) als Text der Knöpfe; die Packschritte selbst bleiben (der Knopf «Weiter: Kleider» innerhalb der Packliste ist ein anderer Knopf).
