# Reparatur: Favoriten in der Seitenleiste bleiben und flackern nicht

Auftrag: Noah 18.12.2026 «favoriten menü spinnt. bitte prüfen» (Mac Chrome 1440×800); Reparatur nach «Favoriten besser sichtbar» (PR 2327)

Ein Thema, ein PR. Nur Rechnung und CSS der Seitenleiste, keine Daten.

## Was ist neu
- **Ursache 1:** `SideBar.svelte` rechnete den freien Platz an `scrollHeight` der Orte-Liste. Die Liste füllt aber immer die ganze Leiste, ein freier Platz war darum nie zu sehen: die Favoriten-Zeilen gingen auf Seiten mit vielen Reitern Zeile um Zeile weg, bis nur noch die Überschrift «Favoriten n» stand, und kamen nie wieder. Jetzt wird der Platz an der natürlichen Höhe der Liste gemessen.
- **Ursache 2:** der Knopf «Weitere Orte anzeigen» (`data-menu-more`) nimmt selbst ein paar Pixel Platz und hielt sich damit am Leben, obwohl alles gepasst hätte. Jetzt zählt die Liste nur als abgeschnitten, wenn sie auch ohne den Knopf abgeschnitten wäre.
- **Ursache 3:** beim Seitenwechsel springt die Zahl der Zeilen in Schritten. Jetzt wird die Zahl neu gemessen, wenn die Leiste sich nicht mehr verändert (zwei gleiche Messungen hintereinander), und dann in einem Schritt gesetzt.
- Neuer Test `tests/e2e/favoriten-seitenleiste.spec.js` (Computer 1440×800, 34 Favoriten): sechs Zeilen auf der Seite Favoriten, auf «Touren» weniger aber mindestens eine, höchstens ein Wechsel pro Seitenwechsel, Liste nicht abgeschnitten, kein Knopf «Weitere Orte», danach wieder sechs.

## Was fällt weg oder rutscht tiefer
nichts.

## Selbst entschieden
- Prüfregel (Block 1): nichts schlechter; die Zeilen kommen jetzt zurück, die Orte behalten ihren Platz (die Favoriten nehmen nur, was übrig bleibt).
- Der Wechsel der Zeilenzahl nach einem Seitenwechsel dauert etwa eine Viertelsekunde (zwei Messungen à 120 ms), dafür gibt es keinen Zwischenstand mehr.
- Tests nicht gelockert.

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert.
