# Favoriten unter «Heute abhaken»

PR folgt (Nummer beim Öffnen) · 29.11.2026 · Auftrag: Noah «b» (29.11.2026 13:43, impeccable-Fund F-13)

## Was ist neu
- Auf Heute steht «Heute abhaken» zuerst, die Favoriten gleich darunter (vorher umgekehrt) und nur noch als **eine ruhige Zeile** Chips (Symbol in der Farbe des Bereichs, Name, wo vorhanden die Zahl von heute); die Zeile lässt sich zur Seite wischen, «Alle N ›» bleibt rechts fest und öffnet das Fenster mit den Gruppen. Stift, Vorschläge «Oft genutzt» und der Stern zu «Favoriten» stehen in derselben Zeile; «Favoriten ändern» zeigt die volle Liste zum Ordnen (`compact` in `src/lib/home/PinsTile.svelte`). Die Hauptsache von Heute beginnt damit weit oben (Fund F-13 des täglichen impeccable-Tests).
- Eine gespeicherte Heute-Wand mit der Kachel an erster Stelle und «Heute abhaken» an zweiter tauscht die beiden einmal (Wand-Version 25, `pinsUnderHaken` in `src/lib/home/tiles.js`); von Hand anders gelegte Wände bleiben, wie sie sind. Die fertige Wand (`READY`), der Kopf `HEAD_N2`, `KEEP_TOP` und die Zeichen-Reihenfolge in `Home.svelte` sind angepasst.

## Was fällt weg oder rutscht tiefer
- Die Favoriten rutschen unter «Heute abhaken» und schrumpfen von grossen Karten (zwei mal zwei am Handy) auf eine Chip-Zeile; die Karten-Ansicht fällt auf Heute weg (Noahs Entscheide vom 27.11. «grosse Karten» und 16:08 sind damit ersetzt).

## Selbst entschieden
- Noah wählte «Einzeilig bauen» (Karte 29.11. 15:14), nicht die grossen Karten unter Abhaken. Die Zahl von heute steht als leiser Zusatz im Chip und wird bei langem Text mit «…» gekürzt. Die grossen Karten stehen weiter in der Wand, wo die Kachel von Hand dorthin gelegt wurde, und im Fenster «Alle».

## Entscheide (eigene Datei `docs/decisions/favoriten-unter-haken.md`)
- 29.11.2026: Favoriten unter «Heute abhaken»

## Stand im Plan (roadmap.md / vorhaben.md)
- Keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Heute am Handy öffnen: «Heute abhaken» steht zuerst, darunter eine einzige Zeile mit Favoriten-Chips; seitlich wischen zeigt die weiteren.
2. Am Computer genauso; «Alle N ›» rechts öffnet das Fenster mit den Gruppen, der Stift ändert die Liste.
3. Wer die Wand angepasst hatte (Kachel von Hand verschoben), sieht sie weiter an ihrem Ort.
