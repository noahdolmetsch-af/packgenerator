# Heute sagt jede Sache nur einmal

Auftrag: Noah «a» 07.12.2026 (Gesamtklicktest mit echtem Backup, Fund C4).

## Was ist neu
- Draussen: die Minuten von heute stehen nur noch in der Zeile von «Für heute». Weg sind der Chip unter dem Gruss, das Feld «Draussen» im Körperband, der Gas-Vorschlag «Draussen» in der Karte «Ziele im Blick», der Tipp «Draussen gestern» in «Gestern» und in der Challenge-Karte die Minuten, der Satz «Heute fehlen noch …» und der Balken.
- Velo-Pflege: die fälligen Pflegepunkte stehen in «Jetzt dran», nicht mehr in «Heute fällig», im Hinweis von «Meine Tour» und im Moment.
- Der nächste Kilometer-Meilenstein steht in seiner Kachel, nicht nochmals in der Balance.
- Der Abstand der Wochenkreise unter der Überschrift im Fenster beim langen Druck ist etwas grösser (`TickSheet.svelte`).

## Was fällt weg oder rutscht tiefer
- Der Chip «Draussen» unter dem Gruss entfällt, solange die Zeile von «Für heute» auf Heute steht; ohne sie (Heute leer, Bearbeiten) bleibt er.
- Auf der Seite Challenges ändert sich nichts.

## Selbst entschieden
- Der Platz wird pro Sache gewählt, wo mehr gesagt wird (Zeile hat «+30 Min» und «Tag n von N»; «Jetzt dran» hat den Knopf «Erledigt»).
- Die Regel gilt nur, solange der Platz wirklich auf Heute steht, damit nie etwas ganz fehlt.
- Weitere Wiederholungen (Körper-Stück der Balance, «Deine Woche» «Velo 6 km» gegen «Velo draussen») bleiben, bis Noah sie will.

## Entscheide (für decisions)
- `docs/decisions/heute-einmal-sagen.md`

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Heute bei laufender Challenge: «x von y Min heute» steht einmal, kein Chip «Draussen» unter dem Gruss.
2. Mit fälliger Velo-Pflege: der Punkt steht nur in «Jetzt dran».
3. Challenges öffnen: die Karte «Draussen» ist vollständig.
