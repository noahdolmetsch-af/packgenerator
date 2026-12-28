# Zwei Tourenzahlen angleichen

Auftrag: Noah «ja» am 28.12.2026 auf die Frage aus dem Wochenlauf vom 27.12. (Thread «Gesamtklicktest mit meinen Daten»).

## Was ist neu
- Touren (Handy): Die Zeile «Meine Touren» sagt «24 Touren · 2 hochgeladene Fahrten · 6 warten auf deinen Rückblick». Vorher stand «26 Touren», weil die hochgeladenen Fahrten als Touren mitgezählt wurden. Die Zeile über der Liste auf dem Computer sagte das schon.
- Analyse: Die Liste «Touren in diesem Zeitraum» (und die Streifen im Diagramm) nimmt dieselbe Tourenliste wie Touren und Rückblick (ohne archivierte, Test- und Beispiel-Touren). Der Knopf heisst «Alle n Touren in diesem Zeitraum zeigen».
- Test `tests/tourenzahlen-stelle.test.js` prüft auch die Analyse-Daten.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Geplante Touren im Zeitraum bleiben in der Analyse-Liste (sie zeigen «kein Wert»); nur die Zählstelle ändert sich.
- Selbstprüfung (Block 1): Zeile eine Zeile länger am Handy (zwei Zeilen), sonst nichts Neues, nichts überladen.
- Tests: nichts gelockert.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- `docs/decisions/zwei-tourenzahlen.md`

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Am Handy Touren öffnen: «Meine Touren» nennt Touren und hochgeladene Fahrten getrennt.
2. Auswerten › Analyse › Ruhepuls: unten «Alle n Touren in diesem Zeitraum zeigen».
