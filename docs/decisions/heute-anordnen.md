# Heute frei anordnen

14.12.2026 · Auftrag: Noah «heute soll komplett individuell einstellbar sein, kacheln können einfach nach oben oder unten verschoben werden … alle Altlasten aufräumen» (17:05), «das möchte ich noch vorher machen» (17:06, vor dem Funktionsstopp Mi 17.12. 18:00), Antworten **«1-5a»** (17:30) · Thread «Heute frei anordnen und aufräumen»

## Antworten
1. **Weg 1 «Liste im Fenster»** (nicht direkt auf der Seite als Streifen).
2. **Kurzmenü ⋯ an der Karte** wird mitgebaut (dritter PR), «Nach oben», «Nach unten», «Ganz nach oben», «Ausblenden».
3. **Eine einzige Liste statt Bereiche:** Sobald die Person ordnet, gilt ihre Reihenfolge ohne Überschriften und ohne die Falte «Mehr». Wer nie ordnet, sieht Heute wie bisher.
4. **Daten-Ok:** Die Reihenfolge steht als neue Einstellung `homeOrder` in der Datenbank (in jedem Backup, im Abgleich), getestet mit der Kopie des Backups vom 14.12.
5. **Aufräumen:** Der alte Anpassen-Modus (Ziehen, ‹ ›, ×), «Bereiche anpassen» und die Schalter am Ende von Heute gehen weg, alles steckt in der einen Liste (PR 2).

## Befund (warum Ordnen nicht ging)
Heute bestand aus drei getrennten Teilen: 27 feste Blöcke (`heute/bausteine`, Reihenfolge im Code, im Anpassen-Modus unsichtbar), der Kachel-Wand mit rund 45 Kacheln in sechs Bereichen plus «Mehr», und dem Gruss mit eigenem Chip-Editor. Eine Kachel, die man in einen anderen Bereich zog, sprang nach «Fertig» zurück; «Heute abhaken» und «Favoriten» standen fest oben; «Nach Tageszeit ordnen» schob von selbst um; die Einstellungen lagen an fünf Orten.

## Umsetzung (PR 1)
- Eine Einstellung `homeOrder` = `{ v: 1, order: [ids], hidden: [ids] }`; Ids `b:<Blockname>` und `t:<Kachel>` (`src/lib/home/order.js`, `teile.js`). Ohne Eintrag ändert sich nichts.
- Mit Eintrag zeichnet `heute/Teile.svelte` alle Teile unter dem Gruss in dieser einen Liste; ein Lauf von Kacheln zwischen zwei Blöcken ist eine Wand ohne Bereiche (`Wall.svelte`, `run`). Feste Blöcke (Warnungen und Fragen der App: AppWartet, StravaFragen, WarnZeile, KmZeile) bleiben an ihrem Platz und stehen nicht in der Liste.
- Ausgeblendet = Teil bleibt in der Liste, zeigt sich nicht; die Regeln «jede Sache nur einmal» zählen eine ausgeblendete Kachel nicht mehr als «steht auf Heute».
- Bei der ersten Änderung werden die Kacheln, die unter «Mehr» standen, ausgeblendet (sonst würde Heute von selbst länger); sie warten in der Liste.
- Das Fenster «Heute anpassen» (`HeuteListe.svelte`, Knopf am Ende von Heute): ▲ ▼, Auge, «Ganz nach oben / unten», «Reihenfolge wie am Anfang» (mit Rückgängig), Link zu «Kachel hinzufügen» und zu den alten weiteren Einstellungen (Grössen, Chips, Gewohnheiten).

## Offen (PR 2 und 3)
PR 2 räumt auf: alter Modus, «Bereiche anpassen», Schalter «nach Tageszeit» und «mit Überschriften», die Umstiegsschritte der alten Wand, die alten Tests. PR 3: das Kurzmenü ⋯ an der Karte (Rechtsklick und langes Drücken).
