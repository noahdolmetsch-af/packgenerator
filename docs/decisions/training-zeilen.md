# Training › Woche: weniger Zeilen vor dem Inhalt

Noah 08.12.2026 («3a», Antwort auf den impeccable-Test «Woche»; «freigabe» auf die Bilder): Am Handy standen vier Steuerzeilen vor dem Inhalt von Training › Woche (Orte-Reiter, Chips, «Woche · Aktivitäten · Analysen», Wochenpfeile) und dann noch zwei Knöpfe.

- Die Wochenpfeile mit dem Namen der Woche stehen jetzt im Kopf der Karte «Diese Woche» (`WeekBar` mit `part="nav"`, im Kopf von `WeekStatus`).
- «Wochenplan einrichten» / «Art der Woche» und «Plan anpassen» stehen in einer Zeile unter Geplant und Erledigt (`WeekBar` mit `part="row"`); ohne Plan ist «Wochenplan einrichten» ein ruhiger Link, damit beide in eine Zeile passen.
- «Details» steht am Ende der Karte statt rechts oben.
- Unverändert: Orte-Reiter und Chips (gehören zum Menü-Umbau), die Reiterzeile «Woche · Aktivitäten · Analysen». Beide Knöpfe bleiben (`data-wm-plan`, `data-wm-adjust`), Adressen und Namen bleiben.
