# TrainingPeaks: nicht gewählte Einheiten kommen wieder zur Auswahl (Reparatur)

PR #<Nummer> · 13.12.2026 · Anlass: Noah «ich sehe es nicht» (Thread «Trainingswoche jede Woche leicht anpassen»), Reparatur zu PR 2334

## Was ist neu
- Bei Noah standen die TrainingPeaks-Einheiten der nächsten Woche als feste Einheiten im Plan, der Block «Aus TrainingPeaks» fehlte. Ursache: Das Zurücklegen ins Angebot geschah nur beim allerersten Lesen des Kalenders (`offered`). Eine andere Gerät-Kopie des Plans (Handy, Abgleich) brachte die alten Einheiten danach wieder in den Plan, und sie blieben dort.
- Jetzt geschieht es bei **jedem** Lesen: Einheiten ab heute, die TrainingPeaks geschrieben hat, die niemand angefasst hat (kein Haken, nicht geändert) und die nicht gewählt wurden, werden zum Angebot. Gewählte Einheiten merkt sich der Eintrag (`taken`, Id → Tag, wenige Tage über den Tag hinaus), sie bleiben im Plan.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Reparatur ohne neue Bilder: sichtbar wird nur der schon freigegebene Block «Aus TrainingPeaks» (Noah gab die Bilder am 13.12. um 10:35 frei).
- Eine Einheit, die TrainingPeaks selbst geändert hat, bleibt im Plan, solange sie sich vom Gelesenen unterscheidet (Regel «was du geändert hast, bleibt»).

## Entscheide (eigene Datei `docs/decisions/trainingpeaks-wieder-angebot.md`)
- 13.12.2026: Zurücklegen ins Angebot bei jedem Lesen, Gewähltes in `taken`.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ich › Verbindungen, Karte TrainingPeaks: «Neu abrufen».
2. Woche planen: Die TrainingPeaks-Einheiten der Woche stehen im Block «Aus TrainingPeaks», nicht als feste Einheiten in den Tagen.
