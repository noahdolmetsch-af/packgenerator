# Skitour finden und ihren Tag wählen

Auftrag: Noah 19.12.2026 «1-5a» im Thread «Skitour planen bis Abfahrt vereinfachen», hier die Fragen 1a und 2a aus dem Durchklicken «Neue Skitour planen bis Abfahrt». Bilder vorher/nachher (Handy 390, Laptop 1440×800, Computer 1440×900, mit einer Kopie von Noahs Backup): `/mnt/project-files/online-bilder/skitour-weg-2026-12-19/paket-a/`.

## Was ist neu
- Skitouren (`#/ski`): Oben steht der Knopf «Neue Skitour finden». Er führt zu den Skitouren-Vorschlägen; vorher war das die fünfte Zeile unter dem Bildschirmrand.
- Skitouren: Unter der nächsten Skitour zeigt die Karte «Auch geplant» jede weitere geplante Skitour mit Tag, geplantem Aufstieg und «Bulletin noch offen». Ein Tipp öffnet «Tour planen» dieser Tour (`alsoPlanned` und `planHmOf` in `src/lib/ski.js`).
- Skitouren-Vorschläge: «Als Skitour planen» legt die Tour nicht mehr still auf das nächste Wochenende (am Samstag war das heute). Ein kleines Fenster «Welcher Tag für …?» bietet morgen und die nächsten Wochenendtage als Chips, dazu «Anderer Tag …» mit Datumsfeld. Erst «Skitour anlegen» macht die Tour (`src/lib/skivorschlaege/SkiTagSheet.svelte`, `tagwahl.js`).

## Was fällt weg oder rutscht tiefer
- Die Zeile «Tourenvorschläge» in der Liste auf Skitouren fällt weg. Derselbe Weg steht jetzt als Knopf oben.

## Selbst entschieden
- «Neue Skitour finden» ist ein ruhiger Knopf mit Rahmen, kein zweiter Hauptknopf: Der Hauptknopf der Seite bleibt «Rucksack-Check öffnen» der nächsten Tour (der Wächter verlangt einen Hauptknopf pro Seite). Die Skizze zeigte ihn gefüllt.
- Heute wird nie als Tag angeboten (eine Skitour startet früh). Vorgewählt ist der erste Wochenendtag unter den Chips.
- «Auch geplant» erscheint nur, wenn es mehr als eine geplante Skitour gibt.
- Selbsterklärend, nicht überladen, nichts schlechter: Ein Knopf ersetzt eine Zeile, die Karte «Auch geplant» erscheint nur mit einer zweiten Tour, das Fenster hat eine Frage und einen Knopf.

## Entscheide
- `docs/decisions/skitour-finden-tag.md`

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert. Es folgen die Fragen 3a (Tour-Seite einer Skitour in vier Ski-Schritten), 5a («Tour planen» nach Zeitpunkt) und 4a (Tourtag oben auf Heute).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren › Skitouren öffnen: Oben steht «Neue Skitour finden»; ein Tipp öffnet die Skitouren-Vorschläge.
2. Bei einer Route «Als Skitour planen» tippen: Das Fenster fragt nach dem Tag; einen wählen und «Skitour anlegen» tippen. «Tour planen» öffnet sich mit diesem Tag.
3. Zurück auf Skitouren: Hat es zwei geplante Skitouren, steht die spätere unter «Auch geplant».
