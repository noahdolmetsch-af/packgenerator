# Der Monatsbericht sagt nur, was er weiss

PR folgt · 01.01.2027 · Auftrag: Noah 01.01.2027 «Keine Strava-Quelle: entweder raus oder sinnvoll erklären» (Thread «Kein Strava-Stand im Monatsbericht klären»)

## Was ist neu
- Im Monatsbericht eines Velos (Karte auf Heute in der ersten Woche des Monats, und «Bericht …» unter «Lückenlose km») steht «kein Strava-Stand» nicht mehr. Der Stand ist der Gesamt-km-Wert des Velos aus einer `activities.csv`, die Noah bei Strava holt und in der App importiert; wer Strava nur über die Verbindung nutzt, hat nie einen, und die Zeile sagte jeden Monat «kein Strava-Stand», ohne zu sagen, was das heisst oder was zu tun wäre.
- Ebenso fällt «0 Teile ohne Startpunkt» weg. Die Zeile nennt nur noch, was es gibt: Fahrten und km, die Abweichung zu Strava (sobald ein Stand da ist), Teile ohne Startpunkt (ab 1), letzte Quelle.
- Gemeinsame Stelle für beide Orte: `src/lib/care/reportline.js` (`reportBits`), Test in `tests/kmbook.test.js`.

## Was fällt weg oder rutscht tiefer
- «kein Strava-Stand» im Monatsbericht (raus). Die Aufforderung, `activities.csv` zu importieren, steht weiter unter «km stimmen mit Strava» (Q1) und in der Wochenkarte.
- «0 Teile ohne Startpunkt» im Monatsbericht (raus).

## Selbst entschieden
- «Raus» statt «erklären»: Die Erklärung steht schon an zwei Stellen, wo man etwas tun kann («Noch kein Strava-Stand: activities.csv importieren.» unter Q1); im Bericht wäre sie jeden Monat wiederkehrender Text ohne Handlung (Content first).
- «0 Teile ohne Startpunkt» gleich mit entfernt, gleiche Art Leerlauf.
- Selbsterklärend? Ja: die Zeile ist kürzer und zeigt nur Fakten; nichts überladen, nichts schlechter.

## Entscheide (eigene Datei `docs/decisions/monatsbericht-ruhiger.md`)
- 01.01.2027: Leere Teile im Monatsbericht entfallen; der Vergleich mit Strava erscheint nur mit einem Wert.

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Heute, erste Woche des Monats: die Berichtszeile eines Velos hat kein «kein Strava-Stand» und keine «0 Teile».
2. Velos › Pflege › Velo öffnen › «Lückenlose km»: unten «Bericht …» ebenso.
