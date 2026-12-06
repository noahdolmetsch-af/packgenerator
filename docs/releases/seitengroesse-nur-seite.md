# Seitengrösse: der Wächter zählt nur die Seite

Auftrag: Nachtlauf-Fund 05.12.2026 («Meilensteine 1775 statt höchstens 1710 Elemente»), Noahs «1a» (Thread «Challenges sichtbarer und motivierender machen»)

Nichts Sichtbares geändert, nur der Test `tests/e2e/seitengroesse.spec.js` und seine Budgetdatei.

## Was ist neu
- Der Wächter «Seitengrösse» zählt die Elemente im `<body>` statt im ganzen Dokument. Im `<head>` stehen rund 650 (nach 12 s rund 850) `<link>`-Einträge für die nachgeladenen Bausteine; sie gehören nicht zur Seite, und ihre Zahl hing vom Zeitpunkt der Messung und von der Zahl der Bausteine ab.
- Die 14 Budgets in `tests/seitengroesse-budget.json` sind für den Seiteninhalt neu gemessen (Messwert plus 12 %) und alle niedriger als vorher; Meilensteine: Seite 902 Elemente, Budget 1020 (vorher 1710 für Seite plus Kopf).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Die Seite «Meilensteine» wird nicht geändert: sie ist nicht gewachsen (902 Elemente im body vor und nach PR 2047, den Challenge-PR).
- Kein Budget erhöht, keine Prüfung übersprungen; der Wächter ist gegenüber der echten Seite strenger.

## Entscheide (eigene Datei `docs/decisions/seitengroesse-nur-seite.md`)
- 05.12.2026: Zählweg nur body, Budgets neu (Verweis).

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Nichts Sichtbares; der nächste Nachtlauf muss bei «Seitengroesse» grün sein.
