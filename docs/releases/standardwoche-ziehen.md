# Standardwoche am Handy ziehen, Namen in «Woche planen» heil

PR #<Nummer> · 30.11.2026 · Auftrag: Noah «fortfahren» (Thread «Ziehen und Verschieben live prüfen»; die drei Funde der Prüfung vom 29.11.)

## Was ist neu
- **Standardwoche am Handy** (Seite «Plan anpassen», `#/flow/wochenplan?view=std`, `src/lib/training/StandardWeek.svelte`): einen Platz etwa eine halbe Sekunde drücken und auf die Zeile eines anderen Tages ziehen. Die Zeit bleibt, die Zeile des Zieltags leuchtet, die Meldung über der Standardwoche hat «Rückgängig». Es ist der gemeinsame Ziehbaustein (`src/lib/ui/timedrag.js`) wie in Woche planen und Mein Tag. Ein kurzes Wischen scrollt weiter, ein Tipp öffnet weiter das Fenster des Platzes. Der Untertitel sagt es jetzt. Am Computer ändert sich nichts (das Raster mit Ziehen war schon da).
- **Woche planen am Computer:** in den schmalen Tagesspalten stehen Kästchen und Knöpfe eines Eintrags jetzt auf einer eigenen Zeile über dem Namen (`src/lib/woche/Entry.svelte`, Spalte als Container `daycol` in `src/pages/Woche.svelte`). Der Name hat die ganze Breite und bricht nicht mehr mitten im Wort («Garag-e anrufe-n»). Am Handy änderte sich nichts (dort ist es eine Liste).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- **Ziehen in Training › Woche baue ich hier nicht:** PR 1920 «Eine Wochenansicht» (Thread «Wochenplan-Vorschläge verlässlich machen», inzwischen gemergt) bringt es dort schon (Einheiten ziehen, mit Rückgängig). Ich prüfe es nach dem Merge dieses PR live wie die anderen Orte.
- **Standardwoche am Handy:** nur Tage, die gleichzeitig auf dem Bildschirm stehen, sind Ziel (die Seite scrollt während des Ziehens nicht von selbst). Für weit entfernte Tage bleibt das Fenster des Platzes (Tipp, Tag wählen). Das Randscrollen im gemeinsamen Baustein wäre eine eigene Änderung für alle Orte.
- **Der Baustein `timedrag.js` selbst bleibt unverändert**, damit keine Wächter aller Seiten nötig werden.
- Fertig-Regel: keine neue Seite und keine neue Funktion in `features.js`; Absprung und «Gut zu wissen» sind die der Seite Wochenplan und Woche planen.

## Entscheide (eigene Datei `docs/decisions/standardwoche-ziehen.md`)
- 30.11.2026: Noah holt die Funde der Ziehen-Prüfung von der Warteliste («fortfahren»).

## Stand im Plan (roadmap.md / vorhaben.md)
- Kein Plan geändert; dient Klarheit (ein Weg überall) und Auffindbarkeit (Umplanen mit wenigen Tipps).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Am Handy: Training › Plan anpassen › Standardwoche. Einen Platz eine halbe Sekunde drücken und auf die Zeile eines anderen Tages ziehen; «Rückgängig» holt ihn zurück.
2. Am Computer: Planen › Woche. Ein To-do mit langem Namen: der Name bricht nicht mitten im Wort, Kästchen und Knöpfe stehen darüber.
