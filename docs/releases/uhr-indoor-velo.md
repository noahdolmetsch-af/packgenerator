# Indoor-Velo für Uhr-Einheiten

Auftrag: Noah 01.12.2026 «ich nenne sie nicht gym. ich nenne sie indoor-velo», «zwift und spinning aus health sollen beide zu indoor-velo», «einverstanden» (Thread «Fitbit-Einheiten mit Pulsverlauf zeigen»). Steckbrief: `/mnt/project-files/steckbrief/fitbit-indoor-velo-namen.md`, Entscheid «a».

## Was ist neu
- Eine Fahrt, die die Uhr als «Radfahren» (Typ BIKING) ohne Strecke aufgezeichnet hat (Zwift, Rolle), zählt von selbst für «Indoor-Velo». Eine «Radfahren»-Fahrt mit Strecke bleibt «Velo», «Radfahren im Freien» ändert sich nie. Spinning zählte schon so.
- Eine Einheit der Uhr heisst in der Liste Training › Aktivitäten, bei «Wie war's?», auf ihrer Seite und in Belastung wie die Aktivität, für die sie zählt («Indoor-Velo», «Gym», auch «Sport» → «Gym»). Das Wort der Uhr («Spinning», «Radfahren») steht klein daneben. Ohne passende Aktivität bleibt das Wort der Uhr der Titel.
- Alte Haken ändern sich nicht rückwirkend.

## Was fällt weg oder rutscht tiefer
- Das Wort der Uhr steht nicht mehr als Titel, sondern klein in der zweiten Zeile.

## Selbst entschieden
- «Ohne Strecke» heisst: auf 0,1 km gerundet 0 (wie bei der Anzeige von «0 km»).
- Kein neuer Absprung und keine neue Seite; die Fertig-Regel ist mit den Orten des Pulsverlauf-PR erfüllt.

## Entscheide (eigene Datei `docs/decisions/uhr-indoor-velo.md`)
- 01.12.2026: Zwift und Spinning aus Health → Indoor-Velo; Namen deiner Aktivitäten als Titel.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Training › Aktivitäten: eine Spinning- oder Zwift-Fahrt der Uhr heisst «Indoor-Velo», darunter klein «Spinning» oder «Radfahren».
2. «Wie war's?» auf Woche: dieselbe Einheit heisst gleich.
3. Eine Fahrt mit Strecke aus Health bleibt «Velo».
