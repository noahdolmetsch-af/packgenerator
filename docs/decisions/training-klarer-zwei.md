# Training klarer, zweiter Durchgang: Meditation zählt, ein Ziel, ruhigere Seite

01.01.2027 · Aufträge: Noah «a) Ja, sie zählen mit» (Karte «Soll abgehakte Meditation und Dehnen gegen dein Wochen-Stundenziel zählen?», 01.01.2027 00:30 UTC) und «alle funde N1-N7 lösen» (01:21 UTC), Thread «Training-Seite mit impeccable testen», Bericht `impeccable-training-2027-01-01`.

- **«Erledigt» zählt abgehakte Meditation und Dehnen mit** (ersetzt «Erledigt zählt ohne Meditation», `docs/decisions/training-klarer.md`, `docs/decisions/wochenzahlen-beschriftung.md`, `docs/decisions/woche-meditation-stunden.md`). Die Rechnung steht an der einen Stelle, `doneWeek` in `src/lib/training/wochenzahlen.js`: jede Meditation im Verlauf mit ihren Minuten, dazu eine Einheit des Wochenplans (Meditation, Dehnen), die nur im Plan abgehakt ist, mit ihren geplanten Minuten. Derselbe Tag im Verlauf ersetzt den Plan-Haken (nichts doppelt); Dehnen von Heute ist eine Bewegungs-Einheit und steht schon in den Stunden. Die Zahl der Einheiten («6 Bewegungs-Einheiten») bleibt Bewegung; die Karte sagt «dazu Meditation und Dehnen 1 h 10».
- **Was andere Seiten zeigen:** Heute, Wochenrückblick und Auswerten › Woche rechnen die Stunden weiter mit `weekCalc` (Meditation steht dort neben den Stunden, Noah «D5» 10.12.2026). Sie lesen `doneWeek` nicht, also ändern sie sich nicht; ob sie nachziehen sollen, ist eine Frage an Noah.
- **N1 Ein Ziel:** Diagramm, Ziellinie und Zeile «Diese Woche … von … h» nehmen das Ziel der Karte (`weekAll.goalMins`: in einer Woche mit TrainingPeaks oder Terminen dessen eigenes).
- **N2 Schreibweise:** «Nächste Woche» sagt Stunden wie der Rest («5 h 30» statt «5.5 h»); die Woche heisst überall «KW 53».
- **N3 Diagramm:** Steht ein Balken nahe der Ziellinie, wandert die Beschriftung der Linie nach links, bei Balken auf beiden Seiten unter die Linie.
- **N4 Verpasst:** am Handy eine geschlossene Zeile («2 Einheiten liegen geblieben · neu verteilen ›»), am Computer offen wie zuvor. «Mo–Do: 2 von 10 Einheiten gemacht» sagt, dass die 10 auch Meditation und Dehnen enthält.
- **N5 Knöpfe:** ohne Wochenplan ein Knopf «Wochenplan einrichten», mit Plan «Art» und «Wochenplan anpassen».
- **N6 Rückblick:** die Zeile «Diese Woche x h» unter dem Diagramm steht nur noch, wenn sie Ziel oder Z1–Z2 nennt; die zwei Fitbit-Felder sind ein Satz.
- **N7 Analysen:** kein Pfad über dem Titel («Woche › Training»); die FTP-Karte ohne FTP hat kein «ändern» und kein einzelnes «–».
