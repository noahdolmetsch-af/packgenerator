# Erholungszeit nach langen Tagen anzeigen (Idee 6)

Noah, 30.12.2026 07:17 Zürich: **«1c 2c»** (Thread «Erholung nach Touren in den Wochenplan bringen»; Auftrag «alle Ideen 1-9» vom 29.12.2026).

- **1c**: Ort der Erholungszeit: Wochenplan, Tourseite (Tourplanung) und unter «Danach» nach der Tour.
- **2c**: Sagen die Daten «keine Erholung nötig», sagt die App das ehrlich und fügt die gefühlte Erholung aus «Wi gaht's» (Morgenenergie nach langen Tagen) hinzu.

Umsetzung: ein Satz an einer Stelle (`src/lib/erholung/zeile.js`), drei Orte: Tageskasten nach einem langen Tag in «Woche planen», Hinweiszeilen «Erholung nach der Tour» (Vorbereiten) und «Erholung» (Danach) im Weg der Tour. Die Karte «Meine Tour» auf Heute zeigt nur kommende Touren, deshalb steht «Danach» nur auf der Seite der Tour (Als Nächstes dort). Bei zu wenig Daten (Nächte und Morgen) steht keine Zeile. Nur Beobachtung: nie eine Ursache, nie ein Befehl. Eine Tour zählt als «grosse Strecke» ab zwei Tagen, eine Tagestour als langer Tag ab 80 km Route (Annahme, Selbst entschieden).

Ersetzt wird nichts.
