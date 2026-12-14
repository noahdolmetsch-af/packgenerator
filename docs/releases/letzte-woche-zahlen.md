# «Letzte Woche» zählt wieder den Plan (Wochenzahlen, Teil 1)

PR #<Nummer> · 14.12.2026 · Auftrag: Noah «a» (Thread «Gesamtklicktest mit meinen Daten», Zahlen-Abgleich vom 13.12.), echter Fehler, Vorrang

## Was ist neu
- Die Zeile «Letzte Woche: 9 von 1 Einheiten» (Woche und Woche planen) war falsch: «9» zählte alles Erledigte (auch Aufzeichnungen der Uhr), «1» nur die Einheiten, die im Plan standen. Jetzt steht «Letzte Woche: 1 von 1 geplanten Einheiten + 8 weitere · 7 h 26 · 16 km».
- Neue gemeinsame Rechnung `planShare(done, planned)` in `src/lib/training/wochenzahlen.js`: `{ done, of, extra }`, erledigt nie grösser als geplant, der Rest als «+ n weitere». Ohne Plan steht nur «3 Einheiten erledigt».
- Neue Prüfzeile im Zahlen-Wächter (`zahlen-waechter-seiten.spec.js`): vier Aufzeichnungen und eine geplante Einheit in der Woche davor müssen «1 von 1 geplanten Einheiten + 3 weitere» ergeben.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Für vergangene Wochen kennt die App nur die Einheiten, die als Eintrag im Plan stehen (TrainingPeaks, Trainingsplan, von Hand), nicht den damaligen Wochenplan: «geplant» heisst dort genau das, und die Zeile sagt es.
- Die übrigen Seiten (Kopf, Woche, Wochen-Abschluss, Training, Ziele, Auswerten) folgen in eigenen PRs auf dieselbe Rechnung.
- Keine neuen Daten, kein `api/`.

## Entscheide (eigene Datei `docs/decisions/letzte-woche-zahlen.md`)
- 14.12.2026: Alle Seiten sagen «x von y geplanten Einheiten», Uhr-Einheiten ohne Plan getrennt dahinter (Noah «a»).

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Woche öffnen: Die Zeile «Letzte Woche: …» sagt «x von y geplanten Einheiten», x ist nie grösser als y.
2. Hast du letzte Woche mehr gemacht als geplant, steht «+ n weitere» dahinter.
