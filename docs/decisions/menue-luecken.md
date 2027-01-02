# Menü-Lücken schliessen: Noahs Antworten «1a 2b 3a 4b 5b»

01.01.2027 · Auftrag: Noah «bitte prüfe, ob alle seiten über das menü sinnvoll erreichbar sind. welche sind es nicht und wie können wir diese sinnvoll sichtbar machen» (Thread «Alle Aktivitäten einen Platz im Menü geben»)

**Prüfung:** 237 Adressen aus `docs/app-stand.md`. 107 stehen im Menü, 77 sind einen Tipp entfernt, 17 zwei Tipps; 36 fand der Klick-Roboter in zwei Tipps nicht, 28 davon sind erklärbar (Reiter in der Seite, Suchmuster, Seiten mit Tour oder Daten). Die Gegenprobe mit den Daten vom 13.12. zeigt die tiefen Seiten.

**Noahs Antworten und was gebaut ist:**
- **1a** «Aktivitäten» bleibt unter Training (kein eigener Chip): schon in PR «Alle Aktivitäten», nichts Neues.
- **2b** Die Werkzeuge einer Tour (Touren nebeneinander, Weg zum Ziel, Quiz, Stopps in der Nähe) als «Passt hier»-Zeile (`tripstools` in `src/lib/passthier.js`) am Ende von Touren › Übersicht; nicht im Werkzeugkasten. Die Tour-Seite hat ihre Werkzeuge schon (`tourtools`), darum kommt dort nichts dazu. «Verpflegung» und «Energie für eine Fahrt» bleiben in ihrer Gruppe, weil der Test 2 bis 4 Funktionen pro Zeile verlangt.
- **3a** Ein Link pro Seite, dort wo man sie braucht. Die Prüfung hatte sieben Seiten «ohne Link» gemeldet; das war zu viel: der Klick-Roboter sieht die «Passt hier»-Knöpfe nicht. Schon verlinkt waren Wertliste (Schutz vor Verlust), Kleiderschrank einrichten und Anprobe (Kleiderschrank), Bewährtes (Material) und Rucksack-Check Ski. Wirklich ohne Platz waren **Velomech und Guide** (`care`, Ende von Velos › Pflege) und die Wertliste dort; neu dazu kommt die Zeile `material` (Wertliste, Gear-Import, Strombudget) in der Gruppe «Werkzeuge» von Material.
- **4b** Tiefe Seiten näher: Fahrtechnik-Tagebuch und «Was machte es gut?» (`fahrten`, Ende von Touren › Fahrten), «So entscheidet die App» (`weiss`), Gear-Import und Strombudget (`material`). Nicht gebaut: «Mein Telefon» (`#/me/phone`) und die Seiten des Timers (`#/timer/faces`, `#/timer/log`): sie haben keine Funktion im Verzeichnis und sind Teil von Ich beziehungsweise dem Timer; eine Zeile dafür wäre eine neue Funktion (Regel 3).
- **5b** «Kursblick» (`KURSE`, Taste g k) und «Hören» (`HOEREN`, Taste g o) sind eigene Orte in der Seitenleiste am Computer, wie «Wetter». Die Leiste am Handy bleibt bei fünf Orten; dort stehen beide im Fenster «Menü» und leuchten den Menüknopf (`menuHere`). Die Zeilen unter Ich («Weitere Orte») bleiben.

**Selbst entschieden:** keine Farbe pro Ort für die beiden neuen Orte (sie nehmen die Aktionsfarbe wie Ich und Heute); die Reihenfolge in der Seitenleiste ist Wetter, Kursblick, Hören.
