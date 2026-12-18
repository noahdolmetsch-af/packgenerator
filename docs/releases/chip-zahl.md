# Die Zahl im Chip «Das brauchst du heute» bleibt sichtbar

Auftrag: Meldung des Wackel-Threads 18.12.2026 (Zahl «4 fällig» wurde bei langem Velo-Namen abgeschnitten); Noah gab die Bilder am 18.12. 13:08 UTC frei. Bilder: `/mnt/project-files/online-bilder/chip-zahl/`.

## Was ist neu
- Im Chip unter «Heute abhaken» wird nur noch der Velo-Name gekürzt (Handy auf 10, Computer auf 16 Zeichen, mit «…»); die Zahl dahinter («5 fällig», «Kette in 40 km») bleibt immer ganz sichtbar. Der volle Text steht als Hinweis beim Halten über dem Chip.

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Der Text wird am letzten «: » in Name und Zahl geteilt (`splitName` in `src/lib/home/brauchst.js`); Regen und Geräte-laden bleiben wie vorher.
- Selbsterklärend: gleiche Chips, nur der Name wird kürzer; nichts kommt dazu.

## Entscheide
- `docs/decisions/chip-zahl.md`

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Gib einem Velo mit fälliger Pflege einen langen Namen und öffne Heute.
2. Der Chip unter «Heute abhaken» zeigt den Namen gekürzt, die Zahl ist ganz zu sehen (Handy und Computer).
