# Reparatur: sieben Tests an die neue Frage «Bist du gefahren?» angepasst

PR folgt · 22.12.2026 · Auftrag: Koordinator (main rot nach PR 2615, geplante Touren nachfragen)

## Was ist neu
- Sieben Browser-Tests gingen davon aus, dass eine geplante Tour mit vorbeigegangenem Datum automatisch «Abgeschlossen» ist. Seit PR 2615 bleibt sie «Geplant» und fragt «Bist du gefahren?». Die Tests legen ihre Tour jetzt so an, wie sie wirklich gefahren ist: in der App beendet (`finished`).
- `uebergaenge`, `heute-ruhig`, `debrief-quick`: die Tour ist beendet, Heute fragt «Wie war …?».
- `pack-am-koerper-fest`: die gefahrene Tour ist beendet, Teile sind nur zu lesen, «Wieder öffnen» ist da.
- `bagweigh`, `gesamtgewicht`, `gewichtsziel`: die Fixture-Tour ist nicht beantwortet, also geplant und nicht fest; das Öffnen über «Wieder öffnen» entfällt, der Test prüft stattdessen, dass sie «Geplant» ist.

## Was fällt weg oder rutscht tiefer
- nichts (nur Tests, kein App-Code)

## Selbst entschieden
- Nichts gelockert: jede Aussage der Tests bleibt, nur der Ausgangszustand stimmt jetzt mit der neuen Regel (`docs/decisions/tour-nachfragen.md`).

## Entscheide
- Keine neue.

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts

## Prüfschritte
1. Die sieben Specs laufen grün (Handy und Computer).
