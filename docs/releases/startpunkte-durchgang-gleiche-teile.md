# Startpunkte-Durchgang: der Test findet «Bremsbeläge hinten» in der Zeile «gleiche Teile» wieder

PR #2837 · 01.01.2027 · Auftrag: Bündler (PR 2784, Handy-Teil 3 rot an `startpunkte-durchgang.spec.js:47`, zweimal; 2784 berührt nur `api/`)

## Was ist neu
Nichts Sichtbares in der App, nur ein Test wird nachgeführt. Das war kein Wackler und kein Jahreswechsel, sondern eine Folge von PR 2829 («Velopflege ruhiger», Noah «4a»): Teile, die genau gleich dastehen (gleiche Arbeit, gleicher Tag, gleiche km oder gleicher Startpunkt), stehen ab vier Stück in EINER Zeile «n Teile, alle gleich» (`[data-parts-pack]`). Im neuen Velo des Tests stecken die Bremsbeläge hinten nach dem Durchgang in dieser Zeile, die eigene Zeile `button.prow` ist zu, und der Test fand sie nicht («element(s) not found», auf neuestem main nachgestellt, 1 von 48 Läufen in zwölf Velo-Specs).

- **`startpunkte-durchgang.spec.js`:** Der Test wartet, bis die Teilezeile oder die Sammelzeile da ist, öffnet die Sammelzeile, wenn es sie gibt, und prüft dann wie zuvor, dass die Zeile «Bremsbeläge hinten» nicht mehr «ohne Startpunkt» sagt. Die Erwartung selbst ist nicht gelockert.

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- PR 2829 hatte nur rund 60 Specs laufen lassen (`SMALL_MAX`), dieses Spec gehörte nicht dazu; die anderen elf Velo-Pflege-Specs (`bikecare`, `care-accordion`, `q1km`, `standard-velo`, `velopflege-kurz`, `v0471`, `v0520-tausch`, `velos-karten`, `velo-blaetter`, `velo-blaetter-2`, `velo-design`) sind auf dem neuesten main grün.
- Belegt: 12 Läufe (Handy und Computer, je 3 mal 2) mit der Änderung grün.

## Entscheide (für decisions.md)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts von Hand. Wackelliste: kein Eintrag nötig (nachgeführter Test, nicht wacklig).
