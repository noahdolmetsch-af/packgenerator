# Strecke ohne Versorgung: Wasser nötig gegen deine Flaschen

PR #PR-NUMMER · 31.12.2026 · Auftrag: Noah «4d» (Thread «Verpflegung entlang der Rennstrecke zeigen»; «jetzt» am 31.12.2026)

## Was ist neu
- Die Karte **«Versorgung an der Strecke»** (Tour › Planen › Strecke) nennt unter der Zahl der Orte die **längste Strecke ohne Wasser, offenen Laden und Tankstelle**: «Längste Strecke ohne Wasser, Laden oder Tankstelle: km 36 bis 62 (26 km, etwa 1 h 35 Fahrzeit).» Danach sagt sie, wie viel Wasser du dafür brauchst und was deine Flaschen fassen. Reicht es nicht, steht «Fülle vorher auf oder nimm mehr mit.»
- Weitere Strecken ab 15 km ohne Versorgung stehen in einer kurzen Zeile («Weitere Strecken ab 15 km ohne sie: km 12 bis 30»).
- Das **Höhenprofil** zeichnet jede solche Strecke als gestreiftes Band am unteren Rand (bisher nur die eine Strecke ohne Brunnen). Wo deine Flaschen nicht reichen, ist das Band rot; die Farbenzeile unter dem Profil erklärt beide.
- Gerechnet wird mit dem **Verpflegungsplan**: Wasser je Stunde (kühl und heiss, mehr bei steilem Anstieg, ohne Vorhersage mit etwa 20 °C), Fahrzeit nach dem Tempo der Tour, Flaschen = Zahl mal Liter des Verpflegungsplans (auch je Tour änderbar). Ein Brunnen zählt immer, ein Laden oder eine Tankstelle nicht, wenn sie bei der Ankunft zu sind (Öffnungszeiten gegen die geplante Ankunft); unbekannte Öffnungszeiten zählen mit. Restaurants und Cafés füllen keine Flasche (Noahs Wahl: Wasser, Laden, Tankstelle).

## Was fällt weg oder rutscht tiefer
- Die Zeile «Längste Strecke ohne bekannten Brunnen: km … bis …» ist ersetzt durch die neue Zeile (sie zählt jetzt auch Läden und Tankstellen). Im Profil gilt dasselbe: aus dem einen Band ohne Brunnen werden Bänder ohne Versorgung. Wer die Karte ohne Wasser nutzt (nur Velo-Werkstätten), sieht nichts davon.

## Selbst entschieden
- Seite erklärt sich selbst: ja, es kommt eine Zeile in die bestehende Karte und eine Farbe im Profil dazu, nichts über dem Inhalt (Content first); nichts überladen: die Zeile steht nur, wenn Orte gefunden sind und es eine Strecke ab 15 km gibt, und nennt nur eine Strecke ausführlich.
- Die Flaschen kommen aus dem Verpflegungsplan (eine Stelle, pro Tour änderbar). Die Flaschenhalter am Velo («Flaschenhalter 1 und 2» in den Taschen) lese ich nicht: Flaschen gehen auch in Trikottaschen oder den Rucksack, ein falsch gelesener Halter gäbe eine falsche Warnung. Wenn du willst, dass das Velo die Zahl bestimmt, frage ich das als eigene Frage.
- «Knapp» (Flaschen fassen gerade genug, weniger als ein Viertel Reserve) bekommt im Profil dieselbe Farbe wie «reicht» (gestreift, gelblich), nur «reicht nicht» ist rot: das Profil soll nicht bei jeder Strecke Alarm schlagen. Auf der Karte steht «knapp» im Text.
- Fertig-Regel: Seite, Absprung und «Gut zu wissen» bestehen schon (`f.routepois`, nur die Suchwörter sind ergänzt); leerer Zustand und nächster Schritt wie bisher.

## Entscheide (eigene Datei `docs/decisions/versorgung-luecke.md`)
- 31.12.2026: eine Rechnung für Karte und Profil (`src/lib/orte/versorgung-luecke.js`), Wasser, Laden, Tankstelle zählen als Auffüllort (Noah «4d»).

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung. Folgeschritte aus Noahs Wahl: Nacht und «zu, wenn du ankommst» auf der Tourenkarte (5d), Sonntag/Feiertag (6d), Stern «Muss» (7d).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Tour mit GPX-Strecke öffnen, Planen › Strecke › «Versorgung entlang der Strecke suchen».
2. Unter der Zahl der Orte steht die längste Strecke ohne Versorgung mit Wasser nötig und Flaschen; das Profil zeigt dieselbe Strecke als Band.
3. Im Verpflegungsplan für diese Tour eine kleine Flasche einstellen: Die Zeile warnt, das Band wird rot.
