# «Service» im Velo-Countdown bietet den Werkstattbesuch an

- 07.12.2026 «1-5a» (Zusatzpunkt 4 der Übersichtsseite «Was ein Haken auslöst»), 10.12.2026 «1-7 alle umsetzen»: Der Haken beim Schritt «Service in der Werkstatt» im Velo-Countdown bietet an, den Werkstattbesuch einzutragen.
- Lesart: Die App schreibt nichts selbst. Der Haken zeigt eine Zeile mit «Werkstattbesuch eintragen»; sie öffnet das bekannte Fenster (Werkstatt, Datum, Kilometer, Kosten, Beleg) mit dem Velo des Rennens. Gespeichert wird erst dort; ob es ein ganzer Service ist (Zähler auf 0), entscheidet die Person im Fenster.
- Grund: Ein Werkstattbesuch setzt die Pflege-Zähler zurück; das darf nie aus einem blossen Haken entstehen. Daten-Prüfung deshalb: der Test belegt, dass beim Öffnen des Fensters nichts in `visits` geschrieben wird.
- Offen gelassen: ein eigener Haken «Rennen gefahren» gibt es in der App nicht (die Tour wird über Strava/Rückblick abgeschlossen); er wurde nicht neu erfunden.
