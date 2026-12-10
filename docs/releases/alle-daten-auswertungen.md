# Erholung und Zusammenhänge nutzen alle deine Trainings

Auftrag: Noah 09.12.2026 («a», «Ja, automatisch im Hintergrund»). Thread «Alle Auswertungen mit allen Daten sicherstellen».

## Was ist neu
- Auswerten › Woche, Karte «Erholung nach einer Minute»: holt fehlende Pulskurven der letzten 5 Wochen beim Öffnen von selbst und behält pro Training ein kleines Ergebnis (`src/lib/flow/erholungspeicher.js`), sodass die Karte nicht bei «1 Training» stehen bleibt.
- Zusammenhänge und Analyse zählen Trainings, die nur die Uhr kennt (`src/lib/analyse/alle.js`, `src/lib/training/wochenzahlen.js loadWatchUnits`).
- Neuer Wächter `tests/auswertungen-vollstaendig.test.js` (erfundene Woche, Handzählung).

## Was fällt weg oder rutscht tiefer
- Nichts. Der Knopf «Erholung der letzten Wochen laden» bleibt, falls das Nachladen abbricht.

## Selbst entschieden
- Selbsterklärend / nicht überladen / nicht schlechter: keine neue Fläche, dieselbe Karte füllt sich nur von selbst; Aufrufe begrenzt (120 je Besuch, Stopp beim ersten Fehler).
- Ergebniszeilen höchstens 1500, ältere fallen zuerst weg.

## Entscheide
- `docs/decisions/alle-daten-auswertungen.md`.

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auswerten › Woche öffnen und einen Moment warten: die Karte «Erholung nach einer Minute» zählt hoch und zeigt mehr als ein Training.
2. Seite schliessen und neu öffnen: die Zahlen stehen sofort da.
