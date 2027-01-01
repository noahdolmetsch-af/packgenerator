# Gipfelbuch ruhiger: Funde des Impeccable-Tests gebaut

01.01.2027 · Auftrag: Noah «ja. 1a 2a 3a 4a 5a» (01.01.2027 02:25, Thread «Gipfelbuch mit impeccable testen»), Bericht `notes/impeccable-gipfelbuch-2027-01-01/bericht.md`.

- **Temperatur des Ortes zuerst** (Frage 1a, F1): Karte und Ortsseite zeigen das Wetter des Ortes (Open-Meteo, `gipfelbuch-wetter`). Der Höchstwert des Velocomputers (Strava `tempMax`, über die ganze Fahrt) gilt nur, wenn kein Wetter bekannt ist; auf der Ortsseite steht er als «Gerät: 15 – 37 °C», wenn er mindestens 3 ° vom Ort abweicht oder allein da ist. Das ersetzt «die Temperatur von Strava geht vor» in `docs/app-stand.md` (Zeile Gipfelbuch). Grund: bei Noahs Backup lag die Kartenzahl bei 32 von 34 Karten mindestens 8 ° über dem Wetterdienst (Stelvio 37 ° bei Nieselregen).
- **Handy oben eine Zeile** (2a, F2 und F3): die drei Zahlen sind unter 640 px eine ruhige Zeile statt drei Kacheln, das Album beginnt auf dem ersten Bildschirm. Solange das neue Jahr keinen Besuch hat, stehen die Zahlen des Vorjahres, mit dem Jahr beschriftet (`statYear` in `Gipfelbuch.svelte`).
- **Album kürzer** (3a, F4): die zwei neusten Jahre offen, jedes ältere Jahr eine Zeile zum Öffnen (`ALBUM_OPEN`, `details.yf`), wie in der Liste.
- **«Pass» nach dem Namen** (4a, F5): `placeWord()` in `src/lib/gipfelbuch.js`: ein Name mit Pass, Col, Passo, Joch oder Sattel heisst auch bei Cross Country und Downhill «Pass»; sonst gilt das Wort der Sportart.
- **Sammlungen nach Fortschritt** (5a, F9): Listen mit mindestens einem deiner Orte zuerst, die vollste zuerst, leere in ihrer Reihenfolge danach.
- **Ohne Frage (Regel 3, Reparaturen und Kleinigkeiten, Noah «ja»)**: «Die 48 Gipfel» → ohne Zahl (F8, der Zähler sagt 49); leerer Zustand: ein Knopf «Ort von Hand eintragen» statt zwei Wörter (F7, die untere Leiste fehlt beim leeren Buch); Zeile «Alle weglegen, die tiefer liegen als:» vor den Höhen-Chips (F6); Karten einer Reihe gleich hoch; Kopf der Karte nennt «n Orte ohne Position».
- **Nicht gebaut:** Namen nicht mitten im Wort trennen und die Jahresgruppen «zuletzt» statt «zuerst» (Polish, keine Antwort von Noah).
