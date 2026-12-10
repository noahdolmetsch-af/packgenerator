# Übliche Dauer aus deinen Einträgen

Auftrag: Noah 09.12.2026 («a) Vorschlag aus deinen Daten»). Thread «Alle Auswertungen mit allen Daten sicherstellen».

## Was ist neu
- Meine Aktivitäten, eingeklappte Zeile «Übliche Dauer»: unter einer Sportart steht «Du trägst meist 40 Min ein (5 Einträge).» mit dem Knopf «40 Min übernehmen» (mit Rückgängig), wenn deine eigenen Einträge deutlich von der üblichen Dauer abweichen. Die Zeile nennt oben die Zahl der Vorschläge (`src/lib/flow/usualvorschlag.js`, `UsualMinList.svelte`).

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Selbsterklärend / nicht überladen / nicht schlechter: nur im schon eingeklappten Block, eine Zeile pro Vorschlag, nur wenn es einen gibt; nichts ändert sich ohne Tipp.
- Strava-, Uhr- und automatische Haken zählen nicht (dort ist die Zeit gemessen); ab 4 Einträgen, Mitte der letzten 12.

## Entscheide
- `docs/decisions/uebliche-dauer-vorschlag.md`.

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Meine Aktivitäten öffnen, «Übliche Dauer» aufklappen: bei Gym steht, wie lange du meist einträgst.
2. «… Min übernehmen» tippen: der Wert gilt, «Rückgängig» nimmt ihn zurück.
