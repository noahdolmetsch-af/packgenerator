# Wochenzahlen: Training, Ziele und Mein Trainingsplan (Teil 3)

PR #<Nummer> · 14.12.2026 · Auftrag: Noah «a» (Zahlen-Abgleich vom 13.12.), Thread «Trainingswoche jede Woche leicht anpassen»

## Was ist neu
- Training › Woche: die Zeile «Abgehakt 1 von 15 Einheiten» sagt jetzt «5 von 11 geplanten Einheiten + 4 weitere» (dieselbe Zahl wie Aktiv und Woche). Wochenstern, Meditation/Dehnen-Zeile und Serie bleiben, wie sie waren (sie zählen weiter die Haken des Plans).
- Ziele: die Zeile beim Plan der Woche sagt denselben Satz (vorher «n von m Einheiten des Plans abgehakt»).
- Mein Trainingsplan: das Feld «Einheiten» zeigt die Zahl gross und darunter «von 11 geplanten Einheiten erledigt + 4 weitere».
- Alles aus der einen Stelle `weekShareOf` / `planShare` (`training/wochenzahlen.js`), Text über `shareLine` / `shareStat` (`woche/words.js`). Der Zahlen-Wächter vergleicht Training und Ziele mit der Handzählung.

## Was fällt weg oder rutscht tiefer
- Die Zeile «Abgehakt a von b Einheiten» zählte nur Haken im Plan; wer nur die Haken sehen will, sieht sie weiter am Wochenstern.

## Selbst entschieden
- «Erledigt» zählt alles (Haken, Uhr, Strava), «geplant» sind die Einheiten im Plan: dieselben Zahlen wie Kopf und Woche.
- Auswerten folgt in einem eigenen PR.
- Polieren, keine neuen Daten, kein `api/`.

## Entscheide (eigene Datei `docs/decisions/wochenzahlen-training-ziele.md`)
- 14.12.2026: Alle Seiten sagen «x von y geplanten Einheiten», Uhr-Einheiten ohne Plan getrennt dahinter (Noah «a»).

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Training öffnen: Wochenkarte, «x von y geplanten Einheiten», dieselben Zahlen wie auf Aktiv und Woche.
2. Ziele öffnen: die Zeile beim Plan der Woche sagt dasselbe.
3. Mein Trainingsplan öffnen: das Feld «Einheiten» passt dazu.
- Ein Haken «nur im Plan» (kein Eintrag im Verlauf) zählt in «x von y geplanten Einheiten» mit, wie vorher in «Abgehakt a von b». Das rechnet `planTicks` an der einen Stelle `training/wochenzahlen.js`, deshalb gilt es auf allen Seiten gleich (Aktiv, Woche, Training, Ziele, Mein Plan). Vergangene Wochen haben keinen Plan-Haken, dort zählt nur der Verlauf.
