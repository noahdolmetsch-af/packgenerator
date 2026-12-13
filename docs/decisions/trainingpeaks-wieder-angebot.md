# TrainingPeaks: Zurücklegen ins Angebot bei jedem Lesen

Reparatur zu `docs/decisions/trainingpeaks-auswahl.md`. Bei Noah (13.12.2026) standen die Einheiten trotz «jede Woche auswählen» fest im Plan, weil das Zurücklegen nur beim ersten Lesen lief und ein zweites Gerät sie wieder in den Plan brachte. `mergeFeed` legt jetzt bei jedem Lesen alle unberührten, nicht gewählten TrainingPeaks-Einheiten ab heute zurück ins Angebot. Gewählte stehen in `taken` des Geräte-Eintrags `trainingpeaks`.
