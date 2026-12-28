# Training, Wochenplan und Geschafft sagen dieselben Zahlen

PR (Nummer folgt) · 28.12.2026 · Auftrag: Noah «jetzt weitere runde. zb. training und wochenplan und trainingsplanung und alles was dazu gehört» (Thread «Widersprüche auf der ganzen Live-Seite finden und beheben»).

## Was ist neu
- «Geschafft» nennt unter «Diese Woche» dieselben geplanten Stunden wie Training › Woche: «Geplant 13 h 55, gemacht 0 min» statt «Geplant 7 h». Die Zahl kommt jetzt aus der einen Wochenrechnung (`geplantFromSaved` in `src/lib/training/wochenzahlen.js`, nutzt `weekPlanOf` und `planWeekNumbers`); vorher zählte die Seite nur die gemerkten Einheiten (`plannedWeek` in `src/lib/flow/geschafft.js`). Wochen ohne Wochenplan behalten die alte Zahl.
- Im Wochenplan rechnet der Satz «etwa … h über deinem Ziel» aus Plan minus Ziel der Zeile «Plan: 13 h 55 von 6 h» (`overMins` in `src/lib/training/wochenplan-text.js`): 7.9 h statt 8.1 h (die Schätzung des Planers).
- Auf Ziele sagt ein Ruhetag «Heute zählt Erholen. Keine Vorschläge.» einmal; vorher stand «Heute zählt Erholen.» zweimal (`formSentence` in `src/lib/ziele/words.js`).

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Alle drei sind Reparaturen mit Tests (`tests/jagd-training-woerter.test.js`); keine neue Karte, kein neuer Knopf.
- Die zweite Stundenzeile auf Training («Ziel 6 h» und «Dein Stundenziel für diese Woche: 7 h») bleibt: sie ist Absicht (Noah «Klicktest Zahlen»).
- Nicht gebaut, als Fragen an Noah: Ziele zählen rollend (7 Tage), Stunden und Einheiten Mo–So; Ziele an zwei Orten sagen Verschiedenes (Tennis 1× gegen 2×); «Im Plan stehen noch 11 h 45» gegen «Geplant 13 h 55».
- Selbsterklärend: nichts überladen, nichts schlechter.

## Entscheide (eigene Datei `docs/decisions/widersprueche-jagd-5.md`)
- 28.12.2026: Noah «jetzt weitere runde» (Runde 5).

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Aktiv: etwas abhaken, «Geschafft» öffnen: «Geplant …» gleicht Training › Woche.
2. Wochenplan in einer Woche mit TrainingPeaks über dem Ziel: Satz und «Plan: … von …» passen zusammen.
3. Ziele an einem Ruhetag: ein Satz «Heute zählt Erholen. Keine Vorschläge.».
