# Eine Wochenrechnung, zweiter Teil: Seite «Woche» und Kopf von Aktiv

Auftrag: Noah «ja» 06.12.2026 (Gesamtklicktest, Fund B1), Thread «Wochenplan-Vorschläge verlässlich machen». Folge von `docs/releases/wochenzahlen-eine-stelle.md`.

## Was ist neu
- **Woche** (`src/pages/Woche.svelte`): die Zeile unter dem Titel sagt «k von n Einheiten erledigt · Stunden (Plan: Stunden)». Die erledigten Einheiten und Stunden sind «Erledigt» der gemeinsamen Wochenrechnung (`src/lib/training/wochenzahlen.js`, dieselben wie auf Training, Heute und Auswerten), «Plan» ist «Geplant» (Plan, TrainingPeaks, Termine). Das gilt für jede Woche, die du blätterst; die Wochenplan-Einheiten gibt es nur für diese und die nächste Woche, in den anderen zählen die Einheiten der Woche allein.
- **Aktiv** (`src/pages/Flow.svelte`, `src/lib/flow/WeekGlance.svelte`, `src/lib/flow/weekunits.js`): «diese Woche k von n Einheiten (Mo bis So)» nimmt als «k» die erledigten Einheiten der gemeinsamen Wochenrechnung; das «n» ist dazu die Zahl der festen und geplanten Termine, die noch kommen. Kopf, «Heute abhaken» und Wochenkarte sagen weiter alle dasselbe.
- **Eine Stelle mehr**: `weekPlanOf` und `geplantWeek` in `src/lib/training/wochenzahlen.js` bauen die Planer-Woche und «Geplant» für alle Seiten; Training benutzt dieselbe Funktion (kein eigener Bau mehr).
- **Zahlen-Wächter**: vier Ausnahmen weniger in `KNOWN` (`erledigt-zeit-woche`, `erledigt-einheiten-woche`, `erledigt-einheiten-kopf`, `geplant-woche`); die fünf von Training streicht der Test-PR davor.

## Was fällt weg oder rutscht tiefer
- Auf der Seite «Woche» steht in der Klammer nicht mehr das Wochenziel («Plan: 15 Std»), sondern die geplanten Stunden der Woche («Plan: 14 Std 53»). Das Ziel steht auf Training und im Wochenplan.
- Der Kopf von Aktiv zählt nicht mehr jeden Haken jeder Aktiv-Sache (zum Beispiel Meditation oder Dehnen), sondern die Einheiten, die Training auch zählt.

## Selbst entschieden
- **«n» bleibt wie es war:** das Gesamt der Zeile ist die Zahl der erledigten Einheiten plus das, was noch offen ist (die noch nicht erledigten Einheiten der Woche auf der Seite «Woche», die kommenden Termine im Kopf von Aktiv). So steht nie «7 von 5».
- **Beim Laden bleibt die Zeile leer** statt kurz eine alte Zahl zu zeigen; die Zahlen kommen aus der Datenbank, das dauert einen Augenblick.
- Selbsterklärend, ruhiger, nicht schlechter: gleiche Zeilen wie bisher, nur mit den Zahlen von Training; nichts Neues über dem Inhalt.

## Entscheide
- Keine neuen; siehe `docs/decisions/wochenzahlen-woche-aktiv.md`.

## Stand im Plan (roadmap.md / vorhaben.md)
- Fund B1 des Gesamtklicktests: Training, Woche, Aktiv-Kopf erledigt; Touren und HFV/Schlaf folgen.
