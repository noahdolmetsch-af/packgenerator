# Tour-Seite: der Kopf in einer Zeile

Auftrag: Impeccable-Test «Touren» (Thread «Touren mit impeccable prüfen», 24.12.2026), Punkt 3, Noah «1-5a» (24.12.2026 14:27).

## Was ist neu
- «Was noch fehlt» war eine eigene, zugeklappte Zeile unter den Sprungmarken. Jetzt ist es der erste Chip der Sprungzeile; ein Tipp öffnet den Satz darunter, ein zweiter schliesst ihn.
- Am Handy sind die Chips eine Zeile zum Seitwärtswischen (statt drei Zeilen); die Seite selbst scrollt nie zur Seite.
- Der kleine Link «Alles in einem Tipp abhaken» (Tagestour) und die Wetterzeile (Zwiebel) stehen nicht mehr im Kopf, sondern gleich unter dem ersten Abschnitt («Strecke», «Velo und Taschen»).
- Neuer Test `tests/e2e/tour-kopf-eine-zeile.spec.js` (Bereich Touren). Die Selektoren `data-pack-all`, `data-weather-line`, `data-jump*` und `data-plan-missing` bleiben.

## Was fällt weg oder rutscht tiefer
- Die eigene Zeile «Was noch fehlt» fällt weg (sie ist ein Chip); der Link «Alles in einem Tipp abhaken» und die Wetterzeile rutschen unter den ersten Abschnitt.

## Selbst entschieden
- Selbst-erklärend-Prüfung: nichts überladen, nichts schlechter; der Inhalt (Strecke, Velo) beginnt früher (Content first). Wischen der Chips ist in der App schon üblich.
- Kein Eintrag in `docs/app-stand.md`: keine Funktion kommt dazu oder fällt weg.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- Noah «1-5a» 24.12.2026: Punkt 3 (diese Änderung).

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Eine geplante Tour öffnen: «Was noch fehlt» steht als erster Chip in der Sprungzeile, Tipp öffnet den Satz.
2. Am Handy: die Chips sind eine Zeile; «Strecke» beginnt auf dem ersten Bildschirm.
