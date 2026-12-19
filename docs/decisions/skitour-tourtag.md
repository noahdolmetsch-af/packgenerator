# Der Tourtag einer Skitour zuoberst auf Heute

Noah 19.12.2026, Thread «Skitour planen bis Abfahrt vereinfachen», Antwort «1-5a», hier Frage 4: Am Tourtag steht die Tour zuoberst auf Heute, mit Zeiten und Start-Check. Abgestimmt mit dem Heute-Thread: ein eigener Baustein in `src/lib/home/heute/bausteine/`, keine Änderung an Home.svelte, Wand, Kacheln, Tourkarte, Tagessatz und «Für heute».

## Selbst entschieden
- Der Baustein steht im Platz `gruss` gleich unter der Zeile «Abschnitte» (vor der Frage des Moments) und ist fest (`FIXED_BLOCKS`): auch mit eigener Reihenfolge von Heute bleibt er oben, solange der Tag dauert.
- Er zeigt nur Noahs eigene Einträge (Zeiten, Gefahrenstufe, Rucksack), nie eine Bewertung oder Ampel. Fehlt die Gefahrenstufe, steht «noch nicht eingetragen» als Link zu «Tour planen».
- Ein Knopf: vor dem Start «Start-Check am Parkplatz», nach dem Start «Unterwegs» (Skitouren-Seite). Rega 1414 und Notruf 112 stehen als leise Zeile darunter.
- Sichtbar nur am Tag der Tour, nicht am Vorabend (dort gibt es die Mitteilung «Der Abend davor» und das Vorabend-Fenster).
