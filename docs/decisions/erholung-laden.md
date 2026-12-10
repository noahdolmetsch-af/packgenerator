# Erholung der letzten Wochen laden

09.12.2026 · Noah «A» (Knopf, der die Pulskurven älterer Trainings nachlädt, damit sich die Karte «Erholung nach einer Minute» sofort füllt).

- Ein Knopf auf der Karte (Auswerten › Woche), nur auf Tipp, nie im Hintergrund. Er holt pro Tipp höchstens 12 Trainings der Uhr aus den letzten 35 Tagen (neueste zuerst, nur ab 10 Minuten) über den bestehenden Schritt `hr-curve` (`flow/uhrkurve.js loadCurve`, behält die Kurve auf dem Gerät); bei einem Fehler hört er sofort auf.
- Kein `api/`, keine Änderung an Daten oder Backup: derselbe Aufruf, den die Seite einer Einheit schon macht.
- Ohne Daten der Uhr in den letzten 5 Wochen steht weder Karte noch Knopf; ohne Verbindung sagt die Karte es ruhig.
