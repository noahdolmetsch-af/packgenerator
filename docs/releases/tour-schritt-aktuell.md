# Reparatur: Schritt in der Tour-Seitenleiste ist «aktueller Schritt»

PR folgt · 08.12.2026 · Auftrag: Reparatur nach dem Menü-Umbau (Thread «Menü klarer machen, Handy und Computer gleich»), main war rot (`nav.spec.js` «Today opens the trip it shows», Computer)

## Was ist neu
- Nichts Sichtbares. In der Seitenleiste einer Tour trägt der Schritt, auf dem man ist, jetzt `aria-current="step"` statt `"page"` (`src/lib/nav/SideBar.svelte`): er ist ein Schritt der Tour, nicht der aktuelle Ort. Die Schrittleiste der Tour macht es genauso. Das Hochscrollen zur Markierung in der Seitenleiste kennt beide Werte.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Der Navigations-Test `nav.spec.js` bleibt unverändert: er zählt nur Orte als «aktuelle Seite». `schritte.spec.js` erwartet für den markierten Schritt jetzt `step` (er prüft weiter, dass genau dieser Schritt markiert ist); kein Test wurde gelockert.

## Entscheide (eigene Datei `docs/decisions/tour-schritt-aktuell.md`)
- 08.12.2026: Schritt der Tour-Seitenleiste ist `aria-current="step"`.

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.
