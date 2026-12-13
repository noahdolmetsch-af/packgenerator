# Wochenblick: mehr Spuren, Farben pro Sportart, sanfte Bewegung

PR folgt · 13.12.2026 · Auftrag: Noah «1a 2a 3a 4a 5a» (13.12.2026), Paket 2a von 2, Thread «App aus einem Guss umsetzen»

## Was ist neu
- «Die Woche in Spuren»: ab «Mehr» Knöpfe für weitere Spuren (HFV, Schritte, Aktivzonen-Minuten, Zeit in Pulszonen), «Vorwoche anzeigen» (gestrichelte Linie) und «Dein Üblich» als helles Band hinter Bewegen und Schlaf.
- Bewegen pro Tag nach Sportart gefärbt (Farben der Sportarten, mit Legende).
- Die Balken wachsen sanft ein; «Bewegung: Aus» und «Bewegung reduzieren» halten sie still.

## Was fällt weg oder rutscht tiefer
- Nichts. Auf «Ruhig» bleiben es die vier Spuren wie bisher.

## Selbst entschieden
- Selbsterklärend-Prüfung: Eine Zeile unter der Karte erklärt Band und gestrichelte Linie, sobald sie gezeigt werden; die Farben erklärt die Legende; nichts wird bewertet.
- Das Band bei Bewegen ist je Wochentag (ein freier Tag zählt 0, ohne Band, wenn dieser Tag meist frei ist), beim Schlaf eine Spanne für alle Tage.
- Die Knöpfe stehen erst ab «Mehr», damit «Ruhig» ruhig bleibt; die Wahl gilt für alle Wochen und wird auf dem Gerät gemerkt.
- Neue Datei `wochendetail.svelte.js` erweitert (bereits in `GERAET_DATEIEN`), neuer Schlüssel `pg.weekTracks`.

## Entscheide (eigene Datei `docs/decisions/wochenblick-mehr-spuren.md`)
- 13.12.2026: Noah «1a 2a 3a 4a 5a», «einverstanden, in 2 paketen».

## Prüfschritte (nach dem Merge)
1. Auswerten › Wochenblick, «Mehr» oder «Alles» wählen: bei «Die Woche in Spuren» stehen Knöpfe mit den Spuren; «Schritte» antippen, die Spur erscheint.
2. «Vorwoche anzeigen» antippen: gestrichelte Linien erscheinen; unter der Karte steht, was sie bedeuten.
3. Bewegen zeigt pro Tag Farben nach Sportart; bei zwei oder mehr Sportarten steht eine Legende darunter.
