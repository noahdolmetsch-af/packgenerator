# Eine Zahl für «Heute abhaken»

Auftrag: Noah im impeccable-Gesamttest vom 04.12.2026 (Punkt 11), Antwort «2a»: die Meditation auch auf Heute mitzählen. Entscheid: `docs/decisions/heute-abhaken-zahl.md`.

## Was ist neu
- Heute, Block «Heute abhaken»: die Zahl oben rechts («x von y») zählt die Meditation mit, wie die Seite «Heute abhaken» (`hakenPick` in `src/lib/home/haken.js`). Vorher sagte Heute «1 von 12», die Seite zeigte zwei Haken (Meditation und Yoga).

## Was fällt weg oder rutscht tiefer
- nichts; die Kachel der Meditation bleibt in «Für heute» und steht nicht nochmals im Block.

## Selbst entschieden
- Der Menüpunkt «Plan» zählt die offenen Haken weiter ohne die Meditation (Noah 30.11.2026 «2a», `openTicks` in `src/lib/nav/punkte.js`): die Entscheidung betraf nur die Zahl «x von y».
- Das Heute-Layout bleibt unverändert (Auftrag): nur die Zahl ändert sich.
- Tests: `tests/haken.test.js` (Meditation zählt, ihre Kachel nicht) und `tests/e2e/heute-haken-block.spec.js` (Heute zählt dasselbe wie die Seite «Heute abhaken»); der alte Test «Block zeigt so viele Kacheln, wie die Zahl nennt» gilt jetzt mit einer Kachel weniger (Meditation in «Für heute»).

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- 04.12.2026: Meditation zählt in «x von y» auf Heute mit (siehe `docs/decisions/heute-abhaken-zahl.md`)

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Heute öffnen, die Zahl oben rechts im Block «Heute abhaken» lesen.
2. Mit «Alle ›» die Seite «Heute abhaken» öffnen: abgehakte und alle Kacheln zählen, es sind dieselben Zahlen.
