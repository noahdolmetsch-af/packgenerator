# Kursblick: Verlauf gegen den Index und eine Zeile auf Heute

Auftrag: Noah «5a» und «5d» aus «1c 2a 3abc 4a 5abcd» (27.12.2026), Teil 2 von `docs/releases/kursblick-bank.md`. Entscheide in `docs/decisions/kursblick-verlauf-heute.md`.

## Was ist neu
- **Verlauf gegen den Index** (`depotkurve.js`, Karte «Das gleiche Geld im Index» in `DepotIndex.svelte`): unter den Zahlen ein Diagramm mit dem Wert des Depots (Posten plus bisherige Dividenden) und dem gleichen Geld im SMI und im Welt-Fonds, Tag für Tag ab dem ersten Kauf; an jedem Tag eines Kaufs oder Verkaufs steht eine nummerierte Marke, darunter die Liste der Nummern mit Tag und Art.
- **Zeile auf Heute** (`heutedepot.js`, `DepotBewegungZeile.svelte` in der Tageskarte, ausser nachts): eine ruhige Zeile, wenn die echten Depots zusammen beim letzten Schluss 2 % oder mehr gegen den Schluss davor zugelegt oder nachgegeben haben (Stücke von heute); an einem ruhigen Tag erscheint nichts. Ein Tipp öffnet das Depot. Liest nur das Journal und die gespeicherten Kurse auf dem Gerät; ohne echtes Depot wird von Kursblick nichts geladen (Tempo).

## Was fällt weg oder rutscht tiefer
- nichts. Die Zeile auf Heute steht unter den bestehenden Zeilen der Tageskarte und nur an einem Tag mit klarer Bewegung.

## Selbst entschieden
- **Selbsterklärend, nicht überladen:** die Zeile spricht nur bei klarer Bewegung, das Diagramm steht unter den Zahlen der bestehenden Karte, die Marken sind unter dem Diagramm erklärt.
- Schwelle 2 % (`SCHWELLE` in `heutedepot.js`, an einer Stelle änderbar) und höchstens 4 Tage alter Schluss; ein Fonds, der in einem Tag 2 % bewegt, ist kein Alltag.
- Ein Text auf Heute entsteht erst im Bild (nicht beim Laden), damit er der Sprache folgt, sobald die deutschen Texte da sind.
- Fertig-Regel: Absprung ist die Zeile selbst (Tipp öffnet das Depot); Zeile in `docs/app-stand.md` ergänzt; leerer Zustand: ohne Depot oder ohne klare Bewegung steht nichts.

## Entscheide
- 27.12.2026: Noah «5a» und «5d» (`docs/decisions/kursblick-verlauf-heute.md`).

## Backup
- Keine neue Einstellung, kein neues Feld. Gelesen werden nur `kurse.journal` und die Kurse im Cache.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Kursblick › Meine Anlagen › Depot: «Das gleiche Geld im Index», darunter das Diagramm mit den nummerierten Marken an den Kauftagen.
2. Heute: nach einem Schluss mit 2 % oder mehr Bewegung steht eine Zeile in der Tageskarte; sonst keine.
