# Wochenzahlen: Wochenrückblick in Auswerten (Teil 4)

PR #<Nummer> · 16.12.2026 · Auftrag: Noah «4a» 16.12.2026 (Zahlen bis Mittwoch 17.12. 18:00 gleichziehen), Thread «Trainingswoche jede Woche leicht anpassen»

## Was ist neu
- Auswerten › Woche, Wochenrückblick: der Satz zum Plan («1 von 7 geplanten Einheiten erledigt; Donnerstag blieb offen») sagt jetzt «5 von 11 geplanten Einheiten + 4 weitere erledigt; Donnerstag blieb offen». Dieselbe Zahl wie Aktiv, Woche, Training und Ziele.
- Der Satz kommt aus der einen Stelle `weekShareOf` (`training/wochenzahlen.js`); Text über `shareLine` (`woche/words.js`). `weekNotes` (`weekreview.js`) bekommt den Anteil als Parameter; ohne Anteil (Tests, ältere Aufrufer) gilt die alte Zählung der geplanten Einheiten.
- Die KPI-Felder in Auswerten › Woche (Zeit, Einheiten, Tage, Sportarten) sind Summen der Woche, keine Planzahlen, und bleiben.

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- «Meine Woche» in Training sagt seit dem vorigen PR schon «x von y geplanten Einheiten»; der Satz «n geplante Einheiten sind letzte Woche nicht passiert» (Grund für die nächste Woche) zählt Einheiten mit Termin und bleibt.
- Die Zeile «Ausblick» (nächste Woche) bleibt, weil sie für erzeugte Standardpläne «schon geplant» sagen würde.
- Die Zahl zählt Mengen (wie überall): bringen andere Einheiten die Zahl auf den Plan, bleibt ein Plantag, der nicht stattfand, trotzdem genannt: «2 von 2 geplanten Einheiten + 1 weitere erledigt; der Plan für Donnerstag blieb offen».
- Das Wort «üblich» gehört dem Auswerten-Thread und ist nicht angefasst.
- Polieren, keine neuen Daten, kein `api/`.

## Entscheide (eigene Datei `docs/decisions/wochenzahlen-rueckblick.md`)
- 16.12.2026: auch der Wochenrückblick sagt «x von y geplanten Einheiten» (Noah «4a»).

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auswerten › Woche öffnen: der Satz zum Plan im Wochenrückblick sagt «x von y geplanten Einheiten».
2. Training öffnen: die Wochenkarte nennt dieselben Zahlen.
