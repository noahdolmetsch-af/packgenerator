# Der Gong klingt wieder ganz aus

PR · 03.12.2026 · Auftrag: Noah «gong erklingt aber nur kurz nicht der gesamte klang (wie abgeschnitten)» (Thread «Meditation mit YouTube-Playlist ausbauen»)

## Was ist neu
- Reparatur zum Meditations-Timer «Ohne Ende» (PR 1986): Bei einer Sitzung ohne Ende plant die App die nächsten Gongs jedes Mal neu, sobald ein Gong kommt. Dabei hat sie auch den Gong gestoppt, der gerade noch klang, darum war er nach einem Moment weg. Jetzt klingt ein Gong, der schon begonnen hat, immer ganz aus; nur noch nicht begonnene Gongs werden beim Neuplanen ersetzt.
- Neuer Test `tests/gong-klingt-aus.test.js` (mit nachgebautem Audio): ohne die Reparatur rot, mit grün.

## Was fällt weg oder rutscht tiefer
- nichts. Nichts Sichtbares geändert, nur der Gong klingt jetzt ganz aus.

## Selbst entschieden
- Beim Pausieren oder Beenden klingt ein Gong, der gerade klingt, ebenfalls aus (statt abgeschnitten zu werden); das ist bei einer Klangschale das natürliche Verhalten und war beim End-Gong schon so.
- Ein bereits begonnener Gong bleibt höchstens 16 Sekunden im Plan (länger klingt kein Klang), danach wird er vergessen.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- keine neue Entscheidung

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Meditation › Neue Sitzung › «Ohne Ende», «Gong alle» 1 Minute, starten: Start-Gong klingt langsam aus.
2. Eine Minute warten: Der zweite Gong klingt genauso ganz aus.
