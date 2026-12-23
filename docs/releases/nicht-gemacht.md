# «Nicht gemacht»: Erledigtes zurücknehmen, überall

PR folgt · 23.12.2026 · Auftrag: Noah «1d 2a 3a 4a» (Thread «Erledigtes als «nicht gemacht» markieren»)

## Was ist neu
- Im ⋯ jeder erledigten Sache steht der neue Punkt **«Nicht gemacht»** (nach «Ausblenden», vor «Löschen», Rückgängig inklusive).
- Er steht in: der Liste «Aktivitäten» (Training), der Karte «Letzte Aktivität» auf Heute, jeder Zeile im Haken-Verlauf (Liste und «Woher kommt die Zahl?»), auf der Seite «Geschafft», bei den Erledigt-Feldern der Kalenderwoche auf Aktiv (dorthin führt ein Tipp auf einen Tag der Karte «Diese Woche»), bei einer abgehakten Einheit des Wochenplans und bei Touren (Zeilen in Touren, Fahrten und Rückblick, Menü und Statuszeile der Tour-Seite).
- **Haken** (von Hand, aus dem Plan, von Strava, von der Uhr) gehen weg, samt Kilometern; die Einheit bleibt im Wochenplan offen, die Wochenzahl sinkt («6 von 12»).
- **Strava-Aktivitäten** bleiben in den Daten, zählen aber in keiner Einheit, Wochenzahl oder Liste mehr. **Uhr-Trainings** stehen danach unter «Nicht zählen».
- **Touren** werden «Nicht gefahren»: sie zählen nirgends, Rückblick und Packliste bleiben gespeichert.

## Was fällt weg oder rutscht tiefer
- nichts. In der Einheit des Wochenplans heisst der Knopf bei einer abgehakten Einheit jetzt «Nicht gemacht» statt «Haken zurücknehmen» (gleiche Wirkung).

## Selbst entschieden
- Der Haken-Verlauf war bisher «nur Ansehen» (Hinweis im Code); jede Zeile hat jetzt ein ⋯ am Zeilenende, ohne dass die Zeile höher wird.
- Fertig-Regel: Seite, Absprung, Inhalt, leerer Zustand und nächster Schritt entfallen, weil es keine neue Seite und keine neue Funktion in `features.js` ist, sondern ein Menüpunkt an bestehenden Stellen (steht in `docs/app-stand.md`).
- Selbsterklärend geprüft: kein neuer Block über dem Inhalt, kein neues Wort ausser «Nicht gemacht», nichts wird schlechter.
- Nicht angefasst (offen gesagt): Kilometerstände der Velos und Summen in Auswerten, die Strava-Fahrten direkt lesen.

## Entscheide (eigene Datei `docs/decisions/nicht-gemacht.md`)
- 23.12.2026: Noah «1d 2a 3a 4a»: Tour → «Nicht gefahren», sonst Haken weg; ⋯ überall; Einheit bleibt offen im Plan; Strava und Uhr auch.

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Aktiv › «Diese Woche»: einen Tag antippen, am Erledigt-Feld das ⋯ öffnen, «Nicht gemacht»: der Haken ist weg, «Rückgängig» bringt ihn zurück.
2. Touren › Fahrten: bei einer abgeschlossenen Tour ⋯ › «Nicht gemacht»: sie steht nicht mehr in den Zahlen; Rückgängig stellt sie wieder her.
3. Training › Aktivitäten: bei einer Strava-Aktivität ⋯ › «Nicht gemacht»: sie fehlt in der Liste und in «Letzte Aktivität».
