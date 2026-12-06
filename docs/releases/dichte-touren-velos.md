# Platz: Touren am Handy, Velos am Computer, Bausteine und Handy-Wächter

Auftrag: Noah 06.12.2026 06:51 («zwei Beispiele, wo wir vor allem auf dem Handy extrem viel Platz unnötig verlieren») und «1-5a» 06.12.2026 08:04, danach alle anderen Seiten. Entscheid: `docs/decisions/dichte-touren-velos.md`.

## Was ist neu
- **Touren am Handy** (`src/lib/pack/PackKarten.svelte`, `src/pages/Trips.svelte`): die Packkarten haben keinen Ring mehr, der Titel bekommt die ganze Breite; der Fortschritt ist ein dünner Balken am Kartenfuss plus «50 %» in der Datumszeile. Der Hauptknopf («Weiter mit …») füllt die Reihe, «Zum Rennen» ist ein Flaggen-Knopf daneben, die ganze Karte antippen öffnet die Tour (der Knopf «Öffnen» entfällt am Handy). Die stillen Links unter dem Titel («Rennen», «Route finden», «Tour aus komoot») sind Chips in einer Reihe. Gemessen bei 390 px mit erfundenen Daten: Kopf 258 → 236 px, die ersten drei Karten 855 → 700 px (−18 %); bei grosser Schrift (330 px) 1074 → 809 px (−25 %). Computer unverändert.
- **Tourenpass am Handy** (`src/lib/tourenpass/Tourenpass.svelte`): unter jeder Tour ohne Stempel stehen «Abstempeln» und «Kein Stempel» in einer Reihe (Aktionsreihe) statt untereinander; bei 390 px spart das etwa 52 px je Tour, bei sehr schmalem Fenster (330) brechen sie wie vorher um.
- **Velos am Computer** (`src/lib/bikes/BikeCards.svelte`, nur mit Maus ab 900 px; Noah «fortfahren» 06.12.2026): «Als Nächstes» und «Werkstatt und Verlauf» stehen nebeneinander, «Fahrten-Buch» und «Inspektion starten» auch, die Knöpfe einer Velokarte stehen in Reihen (höchstens drei statt vier), «Neues Velo» ist eine schmale Leiste unter den Karten. Gemessen bei 1440×800 mit erfundenen Daten: etwa 145 px weniger Höhe. Handy unverändert.
- **Zwei Bausteine** (`src/lib/ui/ActionRow.svelte` Aktionsreihe, `src/lib/ui/LinkRow.svelte` Linkreihe): ein Hauptknopf füllt die Reihe, stille Links sind Chips; die Tippfläche bleibt 44 px.
- **Handy-Dichte-Wächter** (`tests/e2e/handy-dichte-waechter.spec.js`, Stand `tests/handy-dichte-basis.json`): 16 Adressen bei 390 und 330 px; leere Zeilen, halbleere Zeilen und Wörter dürfen nicht schlechter werden (Ratsche).

## Was fällt weg oder rutscht tiefer
- Am Handy fällt der Knopf «Öffnen» auf der Packkarte weg (die Karte selbst öffnet die Tour; die Karte hat dafür einen unsichtbaren Knopf mit dem Namen «Öffnen: Tourname»). Der Ring mit der Prozentzahl fällt weg (Balken und Zahl in der Datumszeile).
- Touren am Computer nichts; bei Velos am Computer nichts (die Reihenfolge der Knöpfe auf der Karte ist nur zum Umbrechen anders, die Tab-Reihenfolge folgt dem Bildschirm).

## Selbst entschieden
- Prüfregel «selbsterklärend, nie überladen, nie schlechter»: die Karte erklärt sich weiter selbst (Hauptknopf mit Wort, Titel, Datum, Prozent), nichts kommt dazu, die Tippfläche bleibt 44 px; Tourtippen und Hauptknopf bleiben getrennt (ein Tipp auf den Knopf öffnet nicht die Tour).
- Der Baustein ist ohne Text-Änderung gebaut: keine neuen Texte ausser der News.

## Entscheide (eigene Datei `docs/decisions/dichte-touren-velos.md`)
- 06.12.2026: Noah «1-5a» (Packkarten, Kopf, Wächter rot im PR, Bausteine Pflicht, Reihenfolge Hauptseiten zuerst) und «danach alle anderen Seiten».

## Stand im Plan (roadmap.md / vorhaben.md)
- Dichte am Handy: Touren (Seite 1) gemacht; Dichte am Computer: Velos (Übersicht) gemacht; Heute, Woche, Auswerten, Ich, dann die schlechtesten laut Messung, dann alle anderen folgen.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Am Handy Touren öffnen: die Packkarten haben keinen Ring, einen dünnen Balken am Fuss und «50 %» in der Datumszeile; ein Tipp auf die Karte öffnet die Tour, ein Tipp auf den Hauptknopf geht zum nächsten Schritt.
2. Unter dem Titel stehen «Rennen», «Route finden» und «Tour aus komoot» als Chips in einer Reihe.
3. Am Computer sieht Touren aus wie vorher; Velos: «Als Nächstes» und «Werkstatt und Verlauf» nebeneinander, «Neues Velo» eine schmale Leiste.
