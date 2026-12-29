# Freier nach deinen Daten fragen

PR (Nummer folgt) · 29.12.2026 · Auftrag: Noah «alle Ideen 1-9», «1a 2c 3c 4b 5c» (Thread «Freier nach meinen Daten fragen können», Idee 8)

## Was ist neu
- **Wochentag-Muster:** «An welchem Wochentag trainiere ich am meisten?», «An welchem Wochentag bin ich gelaufen?», «Wie schlafe ich je Wochentag?». Die Karte nennt den Wochentag und listet alle sieben mit Einheiten, Zeit und «an 9 von 13 Tagen»; Körperwerte als Durchschnitt der Tage mit Wert. Ohne Zeitraum zählen die letzten 90 Tage.
- **Zwei Zeiträume nebeneinander:** «Laufen dieses Jahr gegen letztes Jahr», «Oktober gegen November», «die letzten 4 Wochen gegen die 4 davor», «Vergleiche meinen November». Zwei Zeilen, der Unterschied, und die Karte sagt, wenn ein Zeitraum auf die Länge des anderen gekürzt wurde.
- **«Wann war ich zuletzt …?»:** «Wann war ich zuletzt im Gym?», «Wann habe ich zuletzt meditiert?». Der letzte Tag mit Wochentag und «vor 6 Tagen», die zwei Tage davor und wie oft in den letzten 90 Tagen.
- **Fragen ohne Antwort als Liste:** auf der Seite «Fragen» steht am Ende eine zugeklappte Zeile mit den Fragen, die der Assistent nicht beantworten konnte; ein Tipp stellt die Frage noch einmal, das «⋯» entfernt sie mit Rückgängig.
- Drei neue Beispiel-Fragen unter dem Feld des Assistenten.

## Was fällt weg oder rutscht tiefer
- nichts. Die bisherigen Fragen (Sportart und Zeitraum, feste Fragen der Woche, Werkstatt, Touren) antworten wie vorher; «Vergleiche meine letzten vier Wochen» bleibt bei den festen Fragen.

## Selbst entschieden
- Ein Muster nach Wochentag braucht mindestens vier Wochen und sechs Einheiten (Körperwerte: drei Tage je Wochentag), sonst sagt die Karte «zu wenig» und rät nicht.
- Ein Zeitraum, der noch läuft (dieses Jahr bis heute), wird gegen einen ganzen nur so weit gezählt, dass beide gleich lang sind; die Karte sagt es.
- Die Liste im Assistenten (Noah 21.11.2026) bleibt, wie sie ist; die Liste auf «Fragen» ist dieselbe Liste, nur mit dem «⋯»-Menü.
- Zeilenschlüssel der Antwortkarte: statt des Links jetzt der Text (mehrere Zeilen dürfen auf dieselbe Sportart zeigen).
- Selbsterklärend, nichts überladen, nichts schlechter: Die Seiten bekommen keinen neuen Block über dem Inhalt; die Fragen-Seite bekommt am Ende eine zugeklappte Zeile, die nur erscheint, wenn es offene Fragen gibt. Fertig-Regel: Absprung ist die Frage selbst und die Beispiele; keine neue Funktion, also kein neuer Eintrag in `features.js` (nur Suchwörter bei «Assistant»); Erklärung in `docs/app-stand.md`.

## Entscheide (eigene Datei `docs/decisions/frag-daten-freier.md`)
- 29.12.2026: Idee 8 «Frag deine Daten freier» gebaut (Noah «alle Ideen 1-9», 5c «Beides»)

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung: Ausbau von «Frag deine Daten» ohne KI (Paket D der neun Analyse-Ideen).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Öffne den Assistenten und tippe «An welchem Wochentag trainiere ich am meisten?»: Eine Karte nennt den Wochentag und listet alle sieben.
2. Frag «Laufen dieses Jahr gegen letztes Jahr»: zwei Zeilen und der Unterschied; beide Zeiträume haben gleich viele Tage.
3. Frag «Wann habe ich zuletzt meditiert?»: Wochentag, Datum und wie lange es her ist.
4. Frag etwas, das die App nicht kann («Wann ist Vollmond auf dem Mars?»), öffne dann Auswerten › Fragen: Am Ende steht «Eine Frage ohne Antwort».
