# Neue Gemeinden: der echte Fahrplan auf Tipp

PR (Nummer folgt) · Auftrag: Noah «1a 2b 3a 4a 5a» (27.11.2026, Thread «Touren vorschlagen, die neue Gemeinden abhaken»), Punkt 4 «Schätzung in der Liste, echter Fahrplan auf Tipp». Paket 4 von 4. Baut auf Paket 2 auf.

## Was ist neu
- Jede Karte der Touren aus der Liste auf «Neue Gemeinden» hat den Knopf «Fahrplan zeigen» (`src/lib/neuland/TourFahrplan.svelte`). Ein Tipp fragt **einmal** den freien Fahrplan (transport.opendata.ch, kein Konto) nach den nächsten Zügen von deinem Heimbahnhof zum Bahnhof beim Start der Tour; bei einer Tour, die woanders endet, auch nach den Zügen zurück vom Ende nach Hause (Hin und Zurück mit Zeit, Dauer, Umsteigen, Gleis).
- Die Schätzung der Anreise bleibt in der Karte stehen; der Fahrplan ersetzt sie nicht, er ergänzt sie. Der Hinweis sagt: «Von Bahnhof zu Bahnhof; dazu kommt die Fahrt vom Bahnhof zum Start.»
- Teilen sich Zuhause und Start einen Bahnhof, steht «kein Zug nötig». Bei einem Fehler steht «Der Fahrplan ist gerade nicht erreichbar. Die Schätzung oben bleibt.» mit «Nochmals».
- Rechnen: `src/lib/neuland/fahrplan.js` (`trainsBetween`, `askTourTrains`; dieselben Hilfen wie «Zug hin, Velo heim» und «Nach Hause»), Tests `tests/fahrplan.test.js` und der dritte Test in `tests/e2e/neue-gemeinden.spec.js` (Fahrplan nachgebaut, kein echtes Netz).

## Was fällt weg oder rutscht tiefer
- Nichts fällt weg.

## Selbst entschieden
- Der Fahrplan wird nur auf den Tipp gefragt, nie beim Öffnen der Seite und nie für alle Karten gleichzeitig; dabei gehen nur dein Wohnort und der Start und das Ende der Tour an transport.opendata.ch. Die Antwort bleibt für den Tag im Speicher, ein zweiter Tipp auf dieselbe Tour fragt nicht neu.
- Gefragt werden die nächsten Züge ab jetzt, nicht für einen gewählten Tag oder eine Uhrzeit; eine Tourplanung für einen bestimmten Tag kommt mit den Touren selbst.
- Für die Frei geplanten Runden gibt es keinen Fahrplan: sie beginnen und enden zu Hause.

## Entscheide (eigene Datei `docs/decisions/gemeinden-abhaken.md`)
- 27.11.2026: Noah «1a 2b 3a 4a 5a» (siehe Datei), Punkt 4.

## Stand im Plan
Letztes der vier Pakete von «Gemeinden abhaken». Dient «Klarheit» und «Auffindbarkeit» und dem Leitfaden. Kein Plan geändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren › Träume › Neue Gemeinden öffnen, bei der ersten Tour «Fahrplan zeigen» antippen: die nächsten Züge erscheinen.
2. Bei einer Tour, die woanders endet (zum Beispiel Grächen → Sierre): «Hin» und «Zurück» stehen beide da.
