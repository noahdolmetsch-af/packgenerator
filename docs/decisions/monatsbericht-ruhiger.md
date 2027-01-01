# Monatsbericht ruhiger: leere Teile entfallen

01.01.2027 · Noah: «Keine Strava-Quelle. Entweder raus oder sinnvoll erklären» (Thread «Kein Strava-Stand im Monatsbericht klären»; Bild vom Handy: Karte «Monatsbericht Dezember» auf Heute, zwei Velos mit «kein Strava-Stand · 0 Teile ohne Startpunkt»).

- «Strava-Stand» ist der km-Gesamtwert eines Velos aus einer importierten `activities.csv` (`bike.strava`, `reconcile` in `src/lib/kmbook.js`). Die Strava-Verbindung (Schnittstelle) schreibt ihn nicht; darum stand der Hinweis bei Noah immer da.
- Entscheid (Claude, kleine Verbesserung an Gewähltem, Noah «ändern» möglich): raus statt erklären. Die Zeile nennt nur, was sie weiss; der Vergleich mit Strava erscheint nur mit einem Wert, «0 Teile ohne Startpunkt» entfällt. Die Erklärung und die Handlung (`activities.csv` importieren) stehen weiter unter Q1 «km stimmen mit Strava».
- Verworfen: den Hinweis erklären («Importiere activities.csv …»): wiederkehrender Text ohne Knopf im Bericht.
