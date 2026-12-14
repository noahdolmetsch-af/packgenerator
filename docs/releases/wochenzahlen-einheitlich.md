# Wochenzahlen überall «x von y geplanten Einheiten» (Teil 2: Aktiv, Woche, Wochen-Abschluss)

PR #<Nummer> · 14.12.2026 · Auftrag: Noah «a» (Zahlen-Abgleich vom 13.12.), Thread «Trainingswoche jede Woche leicht anpassen»

## Was ist neu
- Aktiv-Kopf (Zeile unter dem Titel, Wochenkarte, «Heute abhaken»): «Diese Woche: 5 von 11 geplanten Einheiten + 4 weitere (Mo bis So)». Vorher zählte der Kopf eigene feste und geplante Termine dazu und kam auf eine andere Gesamtzahl als Woche und Training.
- Woche: die erste Zahl unter dem Titel sagt «5 von 11 geplanten Einheiten erledigt + 4 weitere». Ohne gespeicherten Wochenplan: «4 Einheiten erledigt» (kein «von»).
- Wochen-Abschluss am Sonntag: «Erledigt» ist alles Gemachte (im Plan und darüber hinaus), «Noch offen» das, was der Plan noch enthält; dieselbe Zahl wie der Kopf (`closeWithShare` in `woche/abschluss.js`).
- Alles aus der einen Stelle `weekShareOf` / `planShare` in `training/wochenzahlen.js` (Erledigt gegen Geplant); der Aktiv-Kopf liest sie über den Store `weekShare` (`flow/weekunits.js`, ersetzt `weekDoneN` und `unitsOfWeek`).
- Zahlen-Wächter: Kopf und Woche lesen «x von y geplanten Einheiten + n weitere» und rechnen x plus die weiteren gegen die Handzählung.

## Was fällt weg oder rutscht tiefer
- Der Aktiv-Kopf zählt keine festen Termine mehr als «Einheiten» dazu (sie standen nur dort); wer sie als Einheiten will, plant sie im Wochenplan.

## Selbst entschieden
- «Geplant» ist die gemeinsame Zahl «Einheiten im Plan» (ohne Dehnen und Meditation, wie bisher in Training); Training und Ziele folgen in einem eigenen PR auf dieselbe Schreibweise, ebenso Auswerten.
- Keine neuen Daten, kein `api/`.

## Entscheide (eigene Datei `docs/decisions/wochenzahlen-einheitlich.md`)
- 14.12.2026: Alle Seiten sagen «x von y geplanten Einheiten», Uhr-Einheiten ohne Plan getrennt dahinter (Noah «a»).

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Aktiv öffnen: Zeile unter dem Titel und Wochenkarte sagen dasselbe, «Diese Woche: x von y geplanten Einheiten (Mo bis So)».
2. Woche öffnen: erste Zahl unter dem Titel, «x von y geplanten Einheiten erledigt», x nie grösser als y.
3. «Wochen-Abschluss zeigen»: «Erledigt» und «Noch offen» passen zu dieser Zahl.
