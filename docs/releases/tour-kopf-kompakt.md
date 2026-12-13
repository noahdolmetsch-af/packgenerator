# Tour-Seite: der Kopf wird kompakter

Auftrag: Noah «2a» (12.12.2026), Thread «Täglichen impeccable-Test um 4:40 einrichten».

## Was ist neu
- Auf der Tour-Seite steht keine zweite Zeile mehr mit denselben Angaben (Datum, Wetter), wenn die Tour kein Titelbild hat.
- «Zurück seit 82 Tagen» steht am Ende der Wetterzeile statt in einer eigenen Zeile.
- Der Inhalt der Seite beginnt am Handy rund 50 px höher.

## Was fällt weg oder rutscht tiefer
- Die Chips mit Datum und Wetter über den Teilen (ohne Titelbild); die Angaben stehen unverändert im Kopf.

## Selbst entschieden
- Mit Titelbild bleiben die Chips auf dem Bild, wie sie waren.
- Bei einer geplanten Tour bleibt der Zähler in seiner Zeile (Test und Marke «Geplant · in n Tagen»).
- Selbsterklärend: nichts kommt dazu, eine Zeile weniger.

## Entscheide (für decisions.md)
- 13.12.2026: Siehe `docs/decisions/tour-kopf-kompakt.md`.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Eine abgeschlossene Tour öffnen: unter Titel und Angaben steht gleich die Stufenleiste; in der Wetterzeile steht «Zurück seit … Tagen».
2. Eine Tour mit Titelbild öffnen: die Chips auf dem Bild sind wie vorher.
