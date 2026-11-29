# Favoriten in einer Zeile, und verpasste Einheiten neu verteilt

PR #1875 · 29.11.2026 · Auftrag: Noah «b» und «Einzeilig bauen» (Thread «Lieblingsinhalte besser sichtbar machen»), Noah «1a 2a 3a 4a 5a» (Thread «Wochenplan-Vorschläge verlässlich machen»); ein gemeinsamer Heute-PR auf Noahs «a» (29.11.2026, Bündler)

Zwei Teile, getrennt zu lesen. Teil 1 ändert Heute, Teil 2 nur Training; sie berühren sich in keiner Datei ausser `docs/app-stand.md`.

## Was ist neu

### Teil 1: Favoriten einzeilig unter «Heute abhaken»
- Auf Heute steht «Heute abhaken» zuerst, die Favoriten gleich darunter (vorher umgekehrt) und nur noch als **eine ruhige Zeile** Chips (Symbol in der Farbe des Bereichs, Name, wo vorhanden die Zahl von heute); die Zeile lässt sich zur Seite wischen, «Alle N ›» bleibt rechts fest und öffnet das Fenster mit den Gruppen. Stift, Vorschläge «Oft genutzt» und der Stern zu «Favoriten» stehen in derselben Zeile; «Favoriten ändern» zeigt die volle Liste zum Ordnen (`compact` in `src/lib/home/PinsTile.svelte`). Die Hauptsache von Heute beginnt damit weit oben (Fund F-13 des täglichen impeccable-Tests).
- Eine gespeicherte Heute-Wand mit der Kachel an erster Stelle und «Heute abhaken» an zweiter tauscht die beiden einmal (Wand-Version 25, `pinsUnderHaken` in `src/lib/home/tiles.js`); von Hand anders gelegte Wände bleiben, wie sie sind. Die fertige Wand (`READY`), der Kopf `HEAD_N2`, `KEEP_TOP` und die Zeichen-Reihenfolge in `Home.svelte` sind angepasst.

### Teil 2: «Verpasst? Ich verteile neu» (Wochenplan)
- Die Karte «Verpasst? Verschieben» auf Training › Woche heisst jetzt «Verpasst? Ich verteile neu» (`src/lib/training/plans/Missed.svelte`). Jede verpasste Einheit dieser Woche bekommt einen Vorschlag mit Tag und Zeit («Morgen 09:00», «Di 18:00 (nächste Woche)») und einem Satz, warum. Darüber steht, wie viele Stunden liegen geblieben sind und wie viele von deinem Wochenziel noch fehlen.
- Der Vorschlag kommt aus dem neuen Planer `planMissed` in `src/lib/training/verpasst.js`: keine freien Tage von TrainingPeaks, keine zweite harte Einheit am selben Tag, höchstens 3 Einheiten am Tag, keine Überschneidung mit Zeiten (Vorschläge des Wochenplans, Teamtermine), Regen für Draussen-Einheiten, die Stunden der Woche. Passt diese Woche nicht mehr, nimmt er die nächste.
- «Alle {n} sinnvoll verteilen» setzt alle Vorschläge auf einmal, mit Rückgängig.
- Eine harte oder lange Einheit, die nur in die nächste Woche passen würde, kann gekürzt in diese Woche («Kürzer: 0:55 statt 1:05»).
- «Zählt das?»: deckt eine Aktivität (Garmin, Strava) ab dem verpassten Tag die Einheit schon ab, fragt die Karte; «Ja, zählt» hakt die Einheit am Tag der Aktivität ab.
- «Anderer Tag» zeigt die Tage bis Sonntag und die nächste Woche. «Loslassen» fragt nach dem Grund (krank, keine Zeit, keine Lust, anderes gemacht, ohne Grund); der Grund steht in Training › Analysen › «Plan erfüllt?» als stille Zeile «In den letzten sechs Wochen losgelassen: …» (neue Einstellung `training.letgo`).

## Was fällt weg oder rutscht tiefer
- Teil 1: Die Favoriten rutschen unter «Heute abhaken» und schrumpfen von grossen Karten (zwei mal zwei am Handy) auf eine Chip-Zeile; die Karten-Ansicht fällt auf Heute weg (Noahs Entscheide vom 27.11. «grosse Karten» und 16:08 sind damit ersetzt).
- Teil 2: Die Knöpfe «Heute» und «So» pro Einheit sind nicht mehr die ganze Auswahl: der erste Knopf ist der Vorschlag, die anderen Tage stehen hinter «Anderer Tag». Die Karte zeigt bis zu vier Einheiten statt drei.

## Selbst entschieden
- Teil 1: Noah wählte «Einzeilig bauen» (Karte 29.11. 15:14), nicht die grossen Karten unter Abhaken. Die Zahl von heute steht als leiser Zusatz im Chip und wird bei langem Text mit «…» gekürzt. Die grossen Karten stehen weiter in der Wand, wo die Kachel von Hand dorthin gelegt wurde, und im Fenster «Alle». Die Tippflächen von Stern und Stift in der Zeile sind 44 px breit (Wächter).
- Teil 2: Der Planer ersetzt keinen Wochenplan: er ändert nur die Einheiten, die du verpasst hast. Die Vorschläge des Wochenplans (gestrichelt) und die Teamtermine zählen als Last, werden aber nie verschoben. Einheiten mit der Frage «Zählt das?» nimmt «Alle verteilen» nicht mit und sie belegen noch keinen Platz. Die Obergrenze einer Woche ist das Ziel plus 5 %; ohne Stundenziel gibt es keine Obergrenze und keine kürzere Fassung. Der Regen kommt aus der Vorhersage des Heimatorts; ohne Heimatort oder offline zählt er nicht. Fertig-Regel: Seite, Absprung, «Gut zu wissen» und Leerzustand sind die der Karte «Verpasst?» auf Training › Woche (kein neues Feature, keine neue Seite).

## Backup
- Teil 1 migriert die gespeicherte Heute-Wand einmal (Einstellung `homeWall`, Version 23 oder 24 auf 25). Getestet mit der Kopie von Noahs Backup (`pack-generator-2026-11-27-1609`, nur im Arbeitsordner, nie im Repo, danach gelöscht): die Wand mit 60 Kacheln und Version 23 wird mit dem neuen Code zu Version 25, «haken» und «pins» kommen je genau einmal vor, «pins» steht direkt hinter «haken», ein zweites Lesen ändert nichts mehr; eine Wand der Version 24 mit den Favoriten vorn tauscht die beiden einmal (Test in `tests/heute-a.test.js`). Kein Dexie-Schema, kein `api/`.
- Teil 2 legt nur die neue Einstellung `training.letgo` (höchstens 200 Einträge) in der bestehenden Tabelle `settings` an; keine Migration.

## Entscheide (eigene Dateien)
- `docs/decisions/favoriten-unter-haken.md`: 29.11.2026: Favoriten einzeilig unter «Heute abhaken»
- `docs/decisions/verpasst-verteilen.md`: 29.11.2026: Vorschlag pro Einheit, nächste Woche erlaubt, Knopf für alle, kürzere Fassung, «Zählt das?» und Grund beim Loslassen

## Stand im Plan (roadmap.md / vorhaben.md)
- «Wochenplan-Vorschläge verlässlich machen»: «Verpasst? Verschieben» ist zu «Verpasst? Ich verteile neu» geworden. Nichts weiter offen.
- Favoriten: keine Änderung am Plan.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Heute am Handy öffnen: «Heute abhaken» steht zuerst, darunter eine einzige Zeile mit Favoriten-Chips; seitlich wischen zeigt die weiteren. Am Computer genauso; «Alle N ›» rechts öffnet das Fenster mit den Gruppen, der Stift ändert die Liste.
2. Wer die Wand angepasst hatte (Kachel von Hand verschoben), sieht sie weiter an ihrem Ort.
3. Training › Woche: eine Einheit am früheren Tag dieser Woche, nicht abgehakt. Die Karte zeigt Tag und Zeit mit Grund; ein Tipp auf den Knopf verschiebt sie, «Rückgängig» holt sie zurück.
4. «Loslassen» tippen, «Krank» wählen. Training › Analysen › «Plan erfüllt?» zeigt unten «In den letzten sechs Wochen losgelassen: Krank 1.»
