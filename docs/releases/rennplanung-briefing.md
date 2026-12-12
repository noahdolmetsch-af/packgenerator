# Rennplanung: Briefing-Blatt trägt die Planung

Auftrag: Noah «1a 2a 3 packliste und sichtbarkeit und briefing blatt» (10.12.2026), Paket 3 von 4 (Thread «Rennen»)

## Was ist neu
- Das Briefing-Blatt (Druck, `src/lib/race/Briefing.svelte`) hat einen neuen Teil «Meine Planung» nach «Drop-Bags und Depots»: deine Listen (Flaschen mit Litern, Halterungen, Hygiene) mit Haken (☐/☑), die Lichter mit Leuchtdauer und der längsten Nacht des Plans und die Notizen der Punkte.
- Gelesen wird aus dem Reiter «Planung» (`briefOf` in `planung-lib.js`), das Blatt ändert nichts und merkt sich nichts zusätzlich. Ausgeblendete Punkte und ausgeschaltete Lichter bleiben vom Blatt weg. Ohne Listen, Notizen und Lichter erscheint der Teil nicht.
- Der Teil steht nur im Blatt, nicht im Rennbericht (Bericht schaut zurück).

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Das Blatt ist ein Druck: die Listen stehen als Text mit Haken-Zeichen, nicht als Schalter.
- Die Nacht für die Lichter wird wie im Reiter «Planung» an der Sonne am Start der Route gerechnet.
- Die Neuheit hat keine Bilder (`ohneBild`): das Blatt liegt im einzelnen Rennen; die Bilder an Noah zeigen es.

## Entscheide (eigene Datei `docs/decisions/rennplanung-briefing.md`)
- 10.12.2026: Noah «3 … briefing blatt».

## Stand im Plan (roadmap.md / vorhaben.md)
- Nichts geändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ein Rennen › Reiter «Planung»: bei «Flaschen» eine Flasche, bei «Halterungen» eine Halterung, bei einem Punkt eine Notiz eintragen.
2. Oben im Rennen «Briefing-Blatt» antippen: «Meine Planung» nennt sie.
3. «Flaschen» ausblenden und das Blatt nochmal öffnen: die Flaschen fehlen.
