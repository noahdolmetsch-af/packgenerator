# Der Handschuh-Modus behält am Computer seine grossen Knöpfe

Auftrag: Nachtlauf 05.12.2026, Fund 5 (`notes/nachtlauf-2026-12-05/befunde.md`), über den Koordinator.

## Was ist neu
- Mit eingeschaltetem Handschuh-Modus (Unterwegs › Helfer unterwegs) bleiben Knöpfe und Zeilen am Computer so gross wie am Handy (44/48/56/52/44 px). Seit dem Mausmodus (PR 2009) wurden sie dort auf 40 px kleiner.
- Technisch: `html[data-glove='on']` setzt die Tokens `--tap`, `--tap-m`, `--row`, `--row-m`, `--tap-sq` auf die Fingerwerte zurück (`src/lib/unterwegs/handschuh.css`); sie schlagen den Mausmodus in `app.css`.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Nicht nur `--row` zurückgesetzt, sondern alle fünf Tokens: «gross bleiben» soll für jede Tippfläche gelten, nicht nur für Zeilen. Ohne Handschuh-Modus und am Handy ändert sich nichts.
- Keine Datenänderung.

## Entscheide (eigene Datei `docs/decisions/handschuh-gross.md`)
- 05.12.2026: Handschuh-Modus behält am Computer die Fingerwerte (Nachtlauf-Fund 5, Auftrag des Koordinators).

## Stand im Plan (roadmap.md / vorhaben.md)
- Dichte (Mausmodus): Ausnahme Handschuh-Modus ergänzt.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Am Computer Unterwegs › Helfer unterwegs: Handschuh-Modus «An» schalten, die Knöpfe sind gross.
2. Zurück auf «Automatisch»: wieder kompakt.
