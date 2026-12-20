# Mittagsrunde: die dritte Runde von «Wi gaht's?»

PR folgt · 20.12.2026 · Auftrag: Noah «1a 2c 3a 4a» (Thread «Wi gaht's + Datenanalyse»), Punkt 1a

## Was ist neu
- **Mittags-Runde** oben im Teil «Tag» (11–18 Uhr) der Tageskarte auf Heute: Stimmung und Akku, eine Frage nach der anderen wie in der Abend-Runde (Zurück, Überspringen, Nicht jetzt, «Weitere Fragen»); mit «Mehr» eingeschaltet auch Kopf, Schultern und Zug nach draussen.
- **Mitteilung um 13:00** in der Karte «Täglich» (aus, bis sie eingeschaltet wird; nicht an einem Tag, an dem mittags schon geantwortet wurde).
- Modell: `rounds.midday` (13:00); eine Frage mit eigener Zeit zwischen 11:00 und 17:59 fragt in dieser Runde (vorher in der Abendrunde).

## Was fällt weg oder rutscht tiefer
- Nichts. Fragen mit einer Zeit zwischen 11 und 18 Uhr (Akku, Stimmung, Kopf, Schultern, Zug) fragen jetzt um 13:00 statt erst um 20:30; die Stimmung fragt weiter auch abends.

## Selbst entschieden
- Selbsterklärend, nicht überladen, nichts schlechter: die Karte erscheint nur im Teil «Tag» und nur, wenn eine Mittagsfrage an ist (sonst gar nicht); sie steht über «Idee für heute», nicht über dem Inhalt der Seite.
- Keine eigene Mittagsseite (`#/check/midday`): die Karte genügt, die Seiten bleiben Morgen und Abend.
- Stimmung mittags und abends mit einer Antwort pro Tag: wer mittags antwortet, wird abends nicht noch einmal gefragt (die Tageswerte sind eine Zahl pro Tag).

## Entscheide (eigene Datei)
- `docs/decisions/mittagsrunde.md` (Noah «1a», 20.12.2026)

## Stand im Plan (roadmap.md / vorhaben.md)
- Dient Klarheit und dem Leitfaden; keine Änderung an `roadmap.md` oder `vorhaben.md`.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Heute zwischen 11 und 18 Uhr öffnen: oben in der Tageskarte steht «Mittagsrunde»; Stimmung antworten, dann Akku, dann «Für jetzt geschafft.»
2. Ich › Erinnerungen aufs Handy, Karte «Täglich»: «Mittag» einschalten, Zeit 13:00 prüfen.
