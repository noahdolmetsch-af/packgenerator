# «Kategorie ändern …» im Menü «⋯» von Meine Aktivitäten

PR (Nummer folgt beim Öffnen) · 01.12.2026 · Auftrag: Noah «ja» (Fund zur Auffindbarkeit: «Zähneputzen» auf «Alltag» stellen war nur über Bearbeiten auf der Seite der Sportart zu finden)

## Was ist neu
- Im Menü «⋯» jeder Aktivität unter Aktiv › Meine Aktivitäten steht der Eintrag **«Kategorie ändern …»** (bei pausierten Aktivitäten auch).
- Er öffnet ein kleines Fenster mit den vier Kategorien (Bewegen, Achtsam, Erholung, Alltag), je mit einer Zeile, wofür sie zählt. Ein Tipp speichert sofort, das Fenster schliesst sich, «Rückgängig» steht einige Sekunden da.
- Die Wahl im Editor («Kategorie · Ring») bleibt, es ist dieselbe Einstellung.

## Was fällt weg oder rutscht tiefer
- Nichts. Das Menü «⋯» hat einen Eintrag mehr.

## Selbst entschieden
- Eigenes kleines Fenster (`src/lib/flow/RingSheet.svelte`) statt Untermenü, damit die Zeile «wofür zählt es» zu jeder Wahl lesbar ist.
- Keine automatische Umstellung vorhandener Aktivitäten.

## Entscheide (eigene Datei `docs/decisions/kategorie-im-menue.md`)
- 01.12.2026: Noah «ja».

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

## Prüfschritte (nach dem Merge)
1. Aktiv › Meine Aktivitäten › «⋯» neben Zähneputzen › «Kategorie ändern …».
2. «Alltag» antippen: Fenster schliesst, Hinweis ««Zähneputzen» steht jetzt in «Alltag».» mit «Rückgängig».
