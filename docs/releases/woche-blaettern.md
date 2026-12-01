# Woche beliebig blättern

PR #NNNN · 30.11.2026 · Auftrag: Noah «nicht nur diese und nächste woche, sondern beliebig (also auch zukünftige und vergangene)» (Seite Woche, `#/week`), Thread «Wochenplan-Vorschläge verlässlich machen»

## Was ist neu
- **Woche vor und zurück** (`lib/woche/WeekNav.svelte`, `pages/Woche.svelte`): unter dem Titel zwei Pfeile mit dem Datum der gezeigten Woche und «Diese Woche» zum Zurückspringen, statt der zwei Knöpfe «Diese Woche | Nächste Woche». Der Titel heisst «Diese Woche», «Nächste Woche», «Letzte Woche» oder «Woche 52».
- **Vergangene Wochen** zeigen, was darin stand (Termine, Aufgaben, Einheiten des Plans, Ferien, Touren), ohne «Noch einplanen», ohne Freie-Zeit-Karte, ohne Wochen-Abschluss und ohne Wochenziele (die zählen die laufende Woche).
- **Spätere Wochen** haben alles wie «Nächste Woche». «Woche planen (10 Min.)» bleibt auf diese und die nächste Woche begrenzt, weil der Assistent diese plant.
- «Hinzufügen» (Termin) beginnt am Heute der gezeigten Woche oder an ihrem Montag, wenn Heute nicht darin liegt.
- Die Daten der Woche (Häkchen aus Aktiv, Fahrtenbuch) werden bis 400 Tage in beide Richtungen gelesen (`BROWSE_DAYS`); Grenze der Pfeile: 57 Wochen.

## Was fällt weg oder rutscht tiefer
- Der Umschalter «Diese Woche | Nächste Woche» fällt weg (die Pfeile und «Diese Woche» ersetzen ihn).

## Selbst entschieden
- Die Leiste zeigt nur das Datum, weil der Titel schon sagt, welche Woche es ist (sonst stünde der Name zweimal; Regel «Gleiches Wort nie doppelt»).
- Was länger zurückliegt, als die App Daten hält (Einheiten des Plans 120 Tage, eigene Termine 60 Tage, Kalender eine Woche), ist leer; die Seite sagt «In dieser Woche war nichts geplant.»
- Fertig-Regel: keine neue Seite; Seite, Absprung und «Gut zu wissen» sind die von «Woche planen»; Leerzustand: eigene Zeile für vergangene und späte Wochen.

## Entscheide (eigene Datei `docs/decisions/woche-blaettern.md`)
- 30.11.2026: beliebig blättern (Noah); Pfeile mit Datum statt Umschalter.

## Stand im Plan (roadmap.md / vorhaben.md)
- Kein Plan geändert.
