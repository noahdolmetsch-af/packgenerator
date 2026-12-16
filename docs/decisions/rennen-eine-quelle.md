# Start und Tage eines Rennens aus einer Quelle

14.12.2026 22:38 · Noah «1-5a» zu «Rennen-Seiten: Widersprüche und ein Vorschlag», Fragen 1a und 5a. Thread «Routenbuch für das Hope1000 erstellen».

- Der **Tag des Starts** und die **Tage** des Rennens sind die der Tour (`trip.startDate`, `trip.days`). Kopf, Planung, Rennliste, Plan, Karte und Routenbuch lesen alle `raceOf(stored, trip)`; die **Startzeit** steht auf der Karte «Start und Ziel» der Strategie (gespeichert in `stored.start`, nur die Uhrzeit zählt).
- «Start und Ziel» (Strategie) schreibt Tag und Tage auf die Tour; wer an einer anderen Stelle das Datum der Tour ändert (Rennliste, Tour bearbeiten), ändert damit den Start überall.
- Das Ziel in Tagen ist nicht mehr ein eigener Wert (`stored.targetDays`): ein vorhandener Wert wird einmal auf die Tour verschoben (`promoteDays`) und aus dem Rennen entfernt. Szenarien behalten ihre Tage; beim Zurückholen wandern sie ebenso auf die Tour.
- Daten (Noah «5a»): getestet mit der Kopie der Sicherung vom 14.12. 18:03 (`pack-generator-2026-12-14-1803.json`): von sechs Rennen ändert sich genau eines, Hope 1000 (Ziel 12 Tage, Tour 10 Tage → Tour 12 Tage); alle Startzeiten bleiben gleich.
