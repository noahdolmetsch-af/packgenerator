# Navigation: kleine Funde K-2, K-4 und K-5

13.12.2026 · Quelle: Noah «danach K1-K5» 13.12.2026 14:41 (Antwort auf die Fragerunde des Navigationstests) und «K2-K5 in einem thread» 13.12.2026 17:52; Thread «Kleine Navigationsfunde K2 bis K5 beheben».

## K-2 Gleiche Namen für Verschiedenes

- **Echte Doppelungen, jetzt behoben:** Das Werkzeug «Kompass» (Norden und Richtung vom Sensor des Handys) heisst **«Himmelsrichtung»**; «Kompass» bleibt allein Noahs Seite mit den Zielen (Woche › Alltag › Kompass). Der erste Reiter in Kursblick hiess «Heute» wie die Startseite und heisst **«Tageskurse»**. Beide Wörter stehen in `docs/namen.md`.
- **Nur zwei Adressen derselben Seite, kein Fund:** Kunden und Tennis (`#/me/offers` und `#/me/tennis`), Inspiration (`#/inspiration` und `#/me/inspiration`), Impulse (`#/flow/impulse` und `#/me/frei/impulse`) und Einkaufsliste (`#/me/alltag/einkauf` und die eigene Liste «Shopping list» unter Kalender › Merken) sind je eine Seite beziehungsweise eine Liste; der Test hat die Adressen einzeln gezählt.
- **«Laufen» zweimal** (Sportjahr und Sportseite) löst der Vorschlag 2 des Navigationstests (eine Seite pro Sportart); dort wird es nicht doppelt gebaut.

## K-3 Träume 0 gegen 5

Löst der Vorschlag 3 des Navigationstests (unter den Kompass-Boxen steht «Alle Träume an einem Ort · n»; die Zahl aller Orte kommt aus einer Stelle). Abgesprochen mit dem Navigationstest-Thread, hier wird nichts gebaut.

## K-4 Werkzeugkasten hat zwei Heimaten

Seitenleiste und Pfadzeile sagen längst «Touren › Werkzeugkasten» (Noah «4a» 22.10.2026). Nur die Hilfetexte (Handbuch, «So geht's», Werkzeugkasten-Texte) sagten noch «Ich › Werkzeugkasten». Sie sagen jetzt überall «Touren › Werkzeugkasten». Alte Meldungen in «Was ist neu» und alte Release-Dateien bleiben, wie sie waren.

## K-5 Tipp-Test misst eine leere App

- **Neu gerechnet:** Der Bericht verglich die Adressen genau; der Tipp-Test (`tests/e2e/tippzahl.spec.js`, `reaches`) lässt Zusatz-Parameter zu (`#/bikes?tab=rig` gilt auch für `#/bikes?tab=rig&bike=…`). So gerechnet sind es **17 statt 25 Seiten**, die mit Noahs Daten weiter weg liegen als in `tests/tipps-basis.json` (Handy, ab Heute).
- **Ursache:** Die Basis stammt aus einer fast leeren App. Dort zeigt Heute zum Beispiel eine Zeile «Verbinde deine Daten», bei Noah dagegen die Karte «Noch 139 Tage bis …», die Zeile «Letzte Aktivität» oder seine eigene Auswahl der Kacheln. Mit Daten sind andere Wege kurz, und manche der alten Wege fehlen.
- **Nach der neuen Regel «höchstens zwei Tipps ab dem Ort» (Noah «1a» 13.12.2026) sind 10 davon in Ordnung:** `#/auswerten/analyse`, `#/auswerten/quellen`, `#/bikes?tab=care&view=strava`, `#/me/connections`, `#/me/fitbit`, `#/me/push`, `#/me/checks`, `#/mountain`, `#/racecheck`, `#/ride` (der Tipp auf die Leiste oder auf «Ich» zählt nicht).
- **Noch über zwei Tipps ab dem Ort, mit Besitzer:** `#/debrief/pace`, `#/debrief/freude`, `#/debrief/technik` (nur über den Chip «Mehr» im Rückblick, Touren-Thread), `#/ride/abfahrt` (nur über die Seite Unterwegs), `#/trips/compare` (nur in der Packen-Seite unter «Mehr»), `#/timer` (nur über die Kachel auf Heute, die Noah ausgeblendet hat), `#/flow/sport/act%3Atennis` (löst der Vorschlag 2, eine Seite pro Sportart).
- **Die Basis wird nicht erhöht und kein Test gelockert.** Ein Test mit erfundenen Daten in Noahs Form (wie beim Zahlen-Wächter) wäre der richtige Weg; er ändert, welche Wege der Test sieht, und gehört deshalb nicht in diesen kleinen PR.

## Selbst entschieden

- «Himmelsrichtung» und «Tageskurse» als Namen (Noah kann umbenennen; «Ändern» stoppt es). Die Suche nach «Kompass» findet das Werkzeug über seine Suchwörter weiter.
- Die Kursblick-Datei `Kurse.svelte` ist nicht angefasst, weil der Kursblick-Thread dort gerade den Reiter «Ideen» baut; nur der deutsche Text des Reiters ändert sich.
