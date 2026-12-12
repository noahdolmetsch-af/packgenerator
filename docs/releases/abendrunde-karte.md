# Die Abend-Runde steht jetzt in der Tageskarte

PR folgt · 11.12.2026 · Auftrag: Noah «1-5a» und «jetzt» (Thread «Wi gaht's + Datenanalyse»; Auftrag «Tageskarte optimieren, am Abend die Wi-gaht's-Fragen abfragen»)

## Was ist neu
- **Tageskarte, Abendteil (ab 18:00):** die Karte fragt die Abend-Runde von «Wi gaht's?» Frage für Frage («Frage 3 von 8», ein dünner Balken): Stimmung, Zufriedenheit und Akku zuerst, dann der Rest der Abendfragen. Ein Tipp antwortet und speichert sofort und zeigt die nächste Frage. «Überspringen» (die Frage kommt heute nicht wieder), «Zurück» (die vorige noch einmal) und «Nicht jetzt» (der Rest wartet bis morgen); danach «Gute Nacht. 7 von 8 beantwortet.» mit «Zurück» und «Den Rest jetzt fragen».
- **Fehler behoben:** zwischen 18:00 und 20:30 stand im Abendteil der Karte «Morgen-Runde · Starten». Die Karte folgt jetzt ihrem Teil des Tages, nicht der festen Zeit der Abend-Runde (20:30 bleibt für die Mitteilung und die Erinnerung).
- **Nichts doppelt:** steht die Tageskarte auf Heute, fehlt abends der Streifen «Frage am Abend» (die Karte fragt). Ohne Tageskarte und am Morgen bleibt der Streifen wie bisher.

## Was fällt weg oder rutscht tiefer
- Die Kachel «Abend-Runde · Starten» im Abendteil der Karte ist weg; ihre Seite (`#/check/evening`) öffnet der Titel «Abend-Runde ›» in der Karte. Der Streifen «Frage am Abend» steht abends nicht mehr, solange die Tageskarte auf Heute steht.

## Selbst entschieden
- Selbsterklärend, nicht überladen, nichts schlechter: eine Frage auf einmal, ein Tipp; die Zellen Rückblick, Kilometer und Velo-Pflege bleiben daneben (am Computer ist die Abend-Zelle zwei Spalten breit, am Handy steht sie oben).
- Gespeichert wird wie im Streifen (eine Zeile pro Frage und Tag, `ab-kern-<Frage>-<Tag>`); das Fenster, die Seite und die Auswertungen lesen dieselben Antworten.
- Die Liste ist die der Abendfragen aus «Deine Fragen»; ausgeschaltete Fragen erscheinen nicht. Sind alle aus, steht wie früher die Kachel mit dem Weg zur Seite.

## Entscheide (eigene Datei)
- `docs/decisions/abendrunde-karte.md` (Noah «1-5a», 11.12.2026)

## Stand im Plan (roadmap.md / vorhaben.md)
- Dient Klarheit und dem Leitfaden; keine Änderung an `roadmap.md` oder `vorhaben.md`.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Öffne ab 18:00 Heute (mit der Tageskarte auf Heute): die Karte sagt «Abend-Runde» und «Frage 1 von …»; ein Tipp auf eine Stufe zeigt die nächste Frage.
2. «Überspringen», dann «Zurück»: die Frage kommt wieder. «Nicht jetzt»: «Heute Abend nicht gefragt.»; «Den Rest jetzt fragen» holt sie zurück.
3. Auf Heute steht abends kein zweiter Streifen «Frage am Abend».
