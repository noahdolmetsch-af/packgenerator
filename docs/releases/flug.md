# Flug über die Tour

PR · 21.12.2026 · Auftrag: Noah «Flyover für geplante Skitour …» und «auch für alle anderen Touren», Antwort «1b 2a 3c 4a» (Thread «3D-Flyover für geplante Skitouren»)

## Was ist neu
- Der Knopf **«Route überfliegen»** öffnet ein Fenster mit einer 3D-Karte, in der die Kamera der Linie der Tour entlang über das echte Gelände fliegt: **Play/Pause, Tempo 1×/2×/4×, ein Schieber** für jede Stelle, dazu «km 2.4 von 7.1» und die Höhe.
- Eine **Skitour** fliegt hinauf zum Gipfel, schwenkt dort ruhig um und fliegt auf derselben Linie wieder hinunter (Anzeige «Aufstieg» / «Abfahrt»). Jede andere Tour fliegt einmal vom Start zum Ende.
- Die **Linie ist nach Steilheit gefärbt**, mit Legende unter dem Bild: bei Skitouren die Neigung des Geländes unter der Linie (unter 30°, 30–35°, 35–40°, 40–45°, über 45°), sonst die Steigung der Strecke (unter 5 %, 5–10 %, 10–15 %, über 15 %). Eine Zeile nennt km, Höhenmeter hinauf und hinunter; die Farben sind Zahlen eines Modells, keine Bewertung.
- **Umschalter Karte / Luftbild** (swisstopo). Ausserhalb der Schweiz fliegt die Kamera über die freie Vektorkarte von OpenFreeMap, ohne Umschalter.
- Der Knopf steht auf der Routenkarte einer Tour (geplant), im Rückblick einer abgeschlossenen Tour (gemacht), unter «Der Anstieg» einer Skiroute in den Vorschlägen und in «Skitour planen» bei der Steilheit.
- Neu: `src/lib/flug/` (`dem.js`, `plan.js`, `FlugFenster.svelte`, `FlugKnopf.svelte`), `featreg/flug.js`, `i18n/de/flug.js`, `tests/flug.test.js`; geändert: `pack/RouteCard.svelte`, `review/TripSaved.svelte`, `skivorschlaege/SkiVorschlaege.svelte`, `pages/ski/SkiPlan.svelte`.
- Gratis, ohne Schlüssel: Gelände aus den offenen «Terrain Tiles» (AWS), Karte und Luftbild von swisstopo. MapLibre und die Kacheln laden erst beim ersten Flug; höchstens 40 Höhenkacheln (etwa 5 MB) je Flug, bei langen Touren mit gröberem Gelände.

## Was fällt weg oder rutscht tiefer
- nichts. Der Knopf steht als eine Zeile mit den bestehenden Links der Karte (kein neuer Block über dem Inhalt).

## Selbst entschieden
- Die Farben der Steilheit sind fest (grün, gelb, orange, rot, dunkelviolett) und nicht die der Farbwelt, weil zwei Stufen sonst in manchen Farbwelten gleich aussehen.
- Der Flug beginnt von selbst (ausser bei «Bewegung reduzieren» in den Geräteeinstellungen, dann wartet er auf «Abspielen»).
- Die Dauer: 40 Sekunden für eine kurze Tour, höchstens 2 Minuten für eine lange, bei 1× (Tempo 2× und 4× kürzer).
- Im Rückblick einer gemachten Tour fliegt die Kamera über die gefahrene Linie vom Start zum Ende; eine «Abfahrt» gibt es nur bei Skitouren.
- Offline: nicht gebaut (Noah 4a); ohne Internet sagt das Fenster, dass das Gelände nicht geladen werden konnte, mit «Nochmals».
- Selbst-erklärend geprüft: der Knopf steht neben den vorhandenen Links der Karte, das Fenster hat eine Hauptsache (das Bild), Steuerung und Legende darunter, nichts steht über dem Inhalt; nichts ist schlechter.

## Entscheide (eigene Datei `docs/decisions/flug.md`)
- 21.12.2026: Noahs «1b 2a 3c 4a».

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren › Tourenvorschläge › Skitouren › eine Route öffnen › unter «Der Anstieg» «Route überfliegen»: die Kamera fliegt hinauf und dann hinunter.
2. Schieber in die Mitte ziehen, «Luftbild» tippen: das Bild wechselt, die Kamera bleibt.
3. Eine Mountainbike-Tour mit Route öffnen: die Routenkarte hat denselben Knopf, die Legende nennt Prozent statt Grad.
4. Handy: das Fenster passt auf den Bildschirm, «Fertig» ist unten fest.
