# Einkehr entlang der ganzen Tour, nicht nur am Anfang

PR #2554 · 20.12.2026 · Auftrag: Noah 20.12.2026 «vor allem Orte am Anfang der Strecke … an anderen sinnvollen Stellen entlang der Strecke» (Thread «Einkehr entlang der ganzen Strecke zeigen»)

## Was ist neu
- «Eine Einkehr unterwegs» fragt die freien Kartenserver in Stücken von etwa 15 km und behält je 5 km die besten Orte. Eine Stadt am Start verdrängt die Orte weiter hinten nicht mehr.
- Zugeklappt zeigt die Liste 6 Orte über die ganze Tour verteilt (bei Mehrtagestouren über den ganzen Tag), offene, deine Sterne und deine «Gut»-Orte zuerst.
- Ein Server, der die Zeit überschreitet, gilt nicht mehr als Antwort; vorher stand bei Touren durch Bern 30 Tage lang «Kein Ort bekannt».

## Was fällt weg oder rutscht tiefer
- Die ersten 6 Orte nach km in der zugeklappten Liste (jetzt verteilt). Alle Orte nach km stehen weiter unter «Alle n zeigen».

## Selbst entschieden
- Siehe `docs/decisions/einkehr-ganze-strecke.md`.
- Seite erklärt sich selbst: ja, gleiche Zeilen, gleiche Knöpfe; die km der Zeilen zeigen die Verteilung. Nichts überladen, kein neuer Text. Nichts schlechter: alle Orte bleiben unter «Alle zeigen».

## Entscheide (eigene Datei `docs/decisions/einkehr-ganze-strecke.md`)
- 20.12.2026: Orte über die ganze Strecke (Grund: Noahs Meldung, Befund mit echten Touren).

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Tourenvorschläge › «Interlaken → Adelboden» › «Eine Einkehr unterwegs»: die 6 Orte liegen verteilt bis gegen km 60.
2. «Alle zeigen»: Orte auch nach km 30 da.
3. Eine Tour ab Bern («Bern → Langnau i.E.»): Orte statt «Kein Ort bekannt».
