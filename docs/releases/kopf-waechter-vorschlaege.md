# Kopf-Wächter: Tourenvorschläge sind eine Seite mit zwei Sportarten

PR · 02.12.2026 · Auftrag: Koordinator, main war rot (Thread «Mehr schwere MTB-Touren»)

## Was ist neu
- Nichts Sichtbares geändert, nur der Test: Der Kopf-Wächter (`tests/e2e/kopf-waechter.spec.js`) war auf `main` rot, weil `#/trips/vorschlaege`, `#/trips/vorschlaege/ski` und `#/trips/vorschlaege/sk-` alle den Titel «Tourenvorschläge» tragen. Seit dem Umschalter «Mountainbike | Skitouren» (PR 2001) ist das eine Seite mit zwei Sportarten und dem gleichen Titel (der Skitouren-Test prüft diesen Titel ausdrücklich); «sk-» ist die Ski-Route, die es nicht mehr gibt, auf derselben Seite.
- Die drei Adressen stehen jetzt als eine Seite in `GLEICHE_SEITE` (der dafür vorgesehene Weg, wie bei `#/me` und `#/me?wohnort`). Pfad, Höhe und Stern prüft der Wächter für diese Adressen unverändert, ebenso den Titel jeder anderen Seite.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Eine Zeile in `GLEICHE_SEITE` statt eines eigenen Titels für die Skiansicht: der Skitouren-Test (`vorschlaege-ski.spec.js`) verlangt den Titel «Tourenvorschläge» auf der Skiseite, die Seite ist ein Umschalter und keine zweite Seite.

## Entscheide (eigene Datei `docs/decisions/`)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.
