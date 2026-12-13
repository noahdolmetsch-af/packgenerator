# Meditation bei «Heute abhaken»

Auftrag: Noah 13.12.2026 «Meditation auch bei heute abhaken» (Thread «Meditation mit YouTube-Playlist ausbauen»).

## Was ist neu
- Die Meditation ist wieder eine Kachel im Block «Heute abhaken» auf Heute (`hakenPick`, `src/lib/home/haken.js`). Ein Tipp öffnet wie auf Aktiv das Startfenster (Start oder abhaken), ein langer Druck das Blatt mit Dauer und Ort.
- Die Zahl im Kopf «x von y» zählte die Meditation schon mit; jetzt zeigt der Block genauso viele Kacheln, wie er zählt.

## Was fällt weg oder rutscht tiefer
- Eine Zeile «Meditation» in «Was mir gut tut» oder eine Gewohnheits-Karte «Meditation» erscheint nicht mehr zusätzlich, wenn die Kachel da ist (Regel «jeder Haken nur einmal»).

## Selbst entschieden
- Der Vorschlag in «Für heute» bleibt.
- Die Zahl der offenen Haken im Menü («Plan») bleibt wie bisher ohne die Meditation.
- Selbsterklärend: eine Kachel mehr in der bestehenden Kachelgruppe, kein neuer Block.

## Entscheide
- 13.12.2026: siehe `docs/decisions/meditation-kachel.md` (ändert die Regel vom 30.11.2026 «Meditation nur in Für heute»).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Heute: im Block «Heute abhaken» die Kachel «Meditation» antippen: das Startfenster öffnet sich.
