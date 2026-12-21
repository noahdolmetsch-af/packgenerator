# Kleine Karte am Profil, Brunnen-Suche in Stücken (Test mit Noahs eigenen Daten)

Auftrag: Noah 21.12.2026, Thread «Höhenprofil und Karte gemeinsam bewegen»: «teste das selber online auf der live version mit meinen daten. ich glaube, es gibt probleme».

## Befund (Live-Test mit dem Backup vom 20.12., Handy 390 und Laptop 1440×800)
- Der Punkt auf der Karte lief mit, war aber nicht zu sehen: Auf «Planen › Strecke» liegt die Karte über dem Profil und ist beim Zeigen ins Profil weggescrollt (La Gloria am Laptop: Karte fast 200 px über dem Rand, am Handy ganz draussen). Bei den Tourenvorschlägen steht die Karte ganz oben, das Profil weit unten. Mit den erfundenen Testdaten war die Seite kürzer, darum fiel es nicht auf. Der Rückblick passt (Karte und Profil nah beieinander).
- Die Brunnen-Suche antwortete bei La Gloria (291 km) immer «Der Kartendienst hat gerade nicht geantwortet»: eine Frage für die ganze Tour lief in die Zeitgrenze. Uznach (38 km) klappte.

## Entscheide
- 21.12.2026 (selbst entschieden): Ist die grosse Karte nicht zur Hälfte im Bild, solange das Profil einen Punkt hat, zeigt das Profil in seiner Ecke eine kleine Karte (`src/lib/map/MiniKarte.svelte`): Strecke, gezoomtes Stück kräftig, Punkt. Sie steht auf der Seite gegenüber dem Punkt, damit sie ihn im Profil nicht verdeckt, und lässt Maus und Finger durch. Eine Stelle: Prop `peek` von `ProfileStrip` (Planen über `RouteClimbs`, Tourenvorschläge). Nicht gewählt: eine Karte, die oben kleben bleibt (nähme am Handy die halbe Höhe weg).
- 21.12.2026 (selbst entschieden): `loadPois` fragt lange Touren in Stücken von 15 km (`piecesOf`, wie die Einkehr-Suche seit 20.12.). Fehlt die Antwort für ein Stück, zeigt die Liste, was kam, mit dem Hinweis «Für einen Teil der Strecke hat der Kartendienst nicht geantwortet» und «Nochmals suchen»; die nächste Öffnung fragt wieder.
