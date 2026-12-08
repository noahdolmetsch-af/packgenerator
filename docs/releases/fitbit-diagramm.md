# Pulsdiagramm: antippbar, Höchstpuls, Erholung, Zone färben, Letztes Mal

Auftrag: Noah 08.12.2026 («Noch besser machen … Diagramm antippbar», «Höchstpuls markiert soll zwingend kommen», «1a und überall sonst in der App wo sinnvoll 2a 3a 4b»). Thread «Fitbit-Einheiten mit Puls».

## Was ist neu
- «Puls über die Zeit» auf der Seite einer Einheit (Strava und Uhr) ist das Diagramm von Heute, grösser: Pulsskala, Zonen als Farbbänder, Ø-Linie. Tippen, Ziehen oder Pfeiltasten nennen «Minute 9: Puls 161, Zone 4 Schwelle». Der **Höchstpuls** ist als Punkt markiert, auf der Seite mit «Max 172 · Minute 10».
- **Erholung** (Einheiten der Uhr): ein grauer Teil nach dem Ende und die Zeile «Erholung: Am Ende 162, Nach 1 Min 142 (−20), Nach 2 Min 129 (−33)». Dafür holt `api/google?step=hr-curve` mit `tail=180` die Pulswerte bis 3 Minuten nach dem Ende (`curveOf` mit `tailS`); Durchschnitt, Höchstwert und Zonenminuten bleiben die der Einheit.
- Tipp auf eine **Zonenzeile** («Z4 Schwelle»): die Stellen in dieser Zone sind im Diagramm farbig; zweiter Tipp löscht (`ZoneRows` mit `onpick`).
- Graue Linie **«Letztes Mal»** (Einheiten der Uhr): das letzte ähnliche Training (`similarBefore`), im Tipp-Text «Letztes Mal 156».
- Der Satz «Nur zum Ansehen: Die Uhr hat diese Einheit aufgezeichnet …» am Seitenende ist weg; auf Einheiten der Uhr heisst die Quelle der Zonen «Zonen der App (aus Strava übernommen)».

## Was fällt weg oder rutscht tiefer
- Der Satz «Nur zum Ansehen …» fällt weg. Das alte, nicht antippbare Diagramm (`HrCurve` zeichnete selbst) ist ersetzt.

## Selbst entschieden
- Selbsterklärend / nicht überladen / nicht schlechter: nichts Neues über dem Inhalt; die Zeile «Erholung» und die Legende stehen im Diagramm-Kasten und nur, wenn es Werte gibt.
- Auf Heute bleibt das kleine Diagramm: dort nur der Höchstpuls-Punkt, der Teil nach dem Ende ist abgeschnitten.
- Die Kurven liegen weiter nur auf dem Gerät; eine ältere gespeicherte Kurve wird einmal neu geholt (mit Erholung), bei einem Fehler bleibt sie.

## Entscheide
- `docs/decisions/fitbit-diagramm.md`.

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

## Wichtig vor «Online»
- Änderung an `api/`: Vercel «packgen» muss READY und neu ausgeliefert sein, sonst fehlt die Erholung (die App läuft dann wie vorher).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Aktiv › Training › Aktivitäten: einen Lauf der Uhr öffnen: das Diagramm antippen, der Höchstpuls ist markiert, unter dem Diagramm steht «Erholung» (nach dem ersten Öffnen, das die Pulswerte nochmals holt).
2. «Z4 …» antippen: Stellen farbig; nochmals antippen: weg. Bei früher ähnlich Trainiertem läuft eine graue Linie «Letztes Mal» mit.
3. Eine Strava-Einheit mit Puls öffnen: dasselbe Diagramm zum Antippen, mit Höchstpuls (ohne Erholung).
