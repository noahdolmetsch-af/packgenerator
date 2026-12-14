# Meine Ziele diese Woche (Teil 2b)

PR #<Nummer> · 14.12.2026 · Auftrag: Noah «1-5a» (Thread «Trainingswoche jede Woche leicht anpassen»), Frage 4a; «als nächstes das hier» 14.12. 05:54

## Was ist neu
- «Woche planen» hat unter «Mein Mix» die Karte «Meine Ziele diese Woche»: eine zugeklappte Zeile («n Einheiten diese Woche · k anders als dein Standard»), aufgeklappt eine Zeile je Einheit des Wochenplans (Eishockey, Tennis, Yoga, Gym, Sauna, Velo draussen/drinnen, Laufen, Laufband, Mini-Training) mit «−» und «+».
- Standardmässig gilt eine Änderung **nur für diese Woche** (Chip «Nur diese Woche»). Der Plan der Woche richtet sich danach, deine Standardziele bleiben. Weicht eine Einheit ab, steht «Standard: n» unter dem Namen.
- Mit dem Chip «Immer so» ändern dieselben Tipps stattdessen dein Standardziel (wie «Plan anpassen» im Training); die Änderung nur für diese Woche an dieser Einheit entfällt dann.
- Die Wochen-Änderung steckt im bestehenden Wochenlog (`training.weeklog`, Feld `mode.counts`); `modeCfg` wendet sie an, deshalb rechnen Training, Wochenplan, Heute, «Als Nächstes» und Meine Woche mit derselben Einheitenzahl.

## Was fällt weg oder rutscht tiefer
- nichts (die Karte steht unter «Mein Mix», der Block «Aus TrainingPeaks» rückt nach unten)

## Selbst entschieden
- Keine neue Einstellung: das Feld `counts` hängt am Modus der Woche im Wochenlog (wie «Stunden nur diese Woche»); vergangene Wochen bleiben eingefroren (`setMode`).
- Der freie Ruhe-Block steht nicht in der Liste (er zählt keine Stunden); alle anderen Wochenplan-Einheiten schon.
- Karte zugeklappt (Content first); sie erscheint nur, wenn ein Wochenplan gespeichert ist.
- Ältere App-Versionen kennen `mode.counts` nicht und lassen es beim nächsten Speichern weg.
- Selbst-Erklärung: ein Satz unter den Chips sagt, wofür die Änderung gilt; nichts wird entschieden, was der Mensch nicht angetippt hat.
- Daten: Feld im bestehenden Schlüssel, geht ins Backup, kein `api/`.

## Entscheide (eigene Datei `docs/decisions/meine-ziele.md`)
- 14.12.2026: «+/−» nur diese Woche, «Immer so» macht daraus das Standardziel (Noah «4a»).

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Woche planen: Karte «Meine Ziele diese Woche» aufklappen.
2. Bei Tennis auf «+» tippen: die Zahl steigt, «Standard: n» steht darunter; in der Woche steht eine Tennis-Einheit mehr.
3. «Immer so» wählen, bei Yoga «−»: das Standardziel sinkt (Training › Plan anpassen).
