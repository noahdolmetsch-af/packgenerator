# Reparatur: «Route überfliegen» im Rückblick hat wieder die volle Tippfläche

Auftrag: Koordinator 22.12.2026 (rot auf main: `rueckblick-design.spec.js` «Rückblick gespeichert (T16)» und die Tipp-Prüfung, `sn2x.spec.js` a)); Thread «3D-Flyover für geplante Skitouren»

## Was ist neu
- Der Knopf «Route überfliegen» unter der Karte im Rückblick einer Tour ist am Handy wieder 44 px hoch (`var(--tap)`, am Computer 36 px). Zuvor stand er in einer Linkreihe und war als kleiner Chip nur 32 px hoch.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Im Rückblick steht der Knopf allein unter der Karte und braucht darum keine Linkreihe. Auf der Routenkarte (Seite Packen) bleibt er in der Linkreihe, wie die anderen Links dort (Chip mit unsichtbarer 44-px-Tippfläche, dort prüft kein Test die Höhe).
- Die Tests bleiben unverändert; keine neue Neuigkeit (Reparatur).

## Entscheide (eigene Datei)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Eine gemachte Tour mit Route im Rückblick öffnen (Handy 390): der Knopf «Route überfliegen» unter der Karte ist 44 px hoch und öffnet den Flug.
