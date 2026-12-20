# Quelle und Link bleiben bei der Route

PR folgt · 20.12.2026 · Auftrag: Baustein E «Quellen» der Tourenplanung (Noah 17.12.2026 «1a und b 2a 3a 4b ja 5a»), Thread «Beste Tourenplanung aller Welten skizzieren»

## Was ist neu
- Holst du eine Route über «Link von Ride with GPS» (Route einer Tour, «Route finden»), merkt sich die Route den Link (`route.origin`, ein neues, optionales Feld). Auf der Seite der eigenen Route («Wetter, Licht und Einkehr») steht dann der Knopf «Quelle: Ride with GPS», der die Route dort in einem neuen Tab öffnet.
- Bei einer komoot-Route zeigt derselbe Knopf den komoot-Link, den die App schon hatte (`route.komoot`).

## Was fällt weg oder rutscht tiefer
- Nichts. Ältere Routen haben keine Quelle und zeigen keinen Knopf.

## Daten
- Neues optionales Feld `route.origin` = `{ name, url }` an der Route einer Tour; keine Migration, keine Schemaänderung, nur https auf `ridewithgps.com`. Ein geteilter Link behält seinen Datenschutz-Code (er ist deiner). Test mit der Kopie eines Backups (Routen ohne Feld lesen sich wie vorher).

## Selbst entschieden
- Ein Link-Import für Komoot und Outdooractive kommt nicht: sie haben keine freie Schnittstelle, und von hier aus lässt sich kein Weiterleiter dafür testen. Für Ride with GPS gab es den Weg über `api/lake` schon seit dem 20.10.2026; dort ist nichts geändert.
- Prüfung (Block 1): erklärt sich selbst, ja (ein Knopf mit dem Namen der Quelle); nichts überladen, ja (ein Knopf, nur wenn es eine Quelle gibt); nichts schlechter, ja.

## Entscheide
- Noah 17.12.2026 «E Quellen: Datei-Import und Links, Weiterleiter über `api/` erlaubt» (`docs/decisions/route-quelle.md`).
