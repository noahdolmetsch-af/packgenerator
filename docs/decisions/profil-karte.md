# Höhenprofil und Karte gemeinsam bewegen

Auftrag: Noah 20.12.2026, Thread «Höhenprofil und Karte gemeinsam bewegen»: «wenn ich im höhenprofil entlang der strecke die maus bewege, soll sich auch der punkt auf der karte gleichzeitig mit verschieben», dann «überall, auf allen karten, nicht nur hier» und «zudem sollen auch andere tourenplanungstools wie verpflegungsstopps etc damit gekoppelt sein».

## Entscheide
- 20.12.2026 (Noah): Der Punkt läuft auf allen Karten mit, die neben einem Höhenprofil stehen.
- 20.12.2026 (selbst entschieden): Eine Stelle rechnet den km des Profils in den Punkt auf der Karte um, `src/lib/map/profilkarte.js` (`spotAt`, `stretchOf`); die Linie wird auf die km der GPX-Datei gestreckt, wie bei den nummerierten Anstiegen. Der Punkt sieht überall gleich aus wie auf der Rennkarte (Farbe `--hi`, heller Rand).
- 20.12.2026 (selbst entschieden): In zwei Schritten. Schritt 1 (dieser PR) bringt den mitlaufenden Punkt auf «Planen › Strecke», den Rückblick, die Live-Karte und das komoot-Fenster; Rennkarte, Tourenvorschläge und fertige Touren hatten ihn schon. Schritt 2 koppelt die Stopps (Brunnen, Werkstätten, Verpflegung, Einkehr) in Profil und Karte, abgestimmt mit dem Einkehr-Thread.
- 20.12.2026 (selbst entschieden): Auf «Planen» zeigt die Karte auch das gezoomte Stück des Profils kräftiger (wie auf der Rennkarte); «Ganze Strecke» nimmt es weg.
- 20.12.2026 (selbst entschieden): Auf der Live-Karte erscheint der Punkt nur, wenn du im Profil woanders hinzeigst als dein Ort; dein Ort bleibt der blaue Punkt.
- 20.12.2026 (selbst entschieden): Das Profil im komoot-Fenster ist jetzt das eingefärbte (wie überall, `detail`), damit Maus und Finger darauf wirken.
