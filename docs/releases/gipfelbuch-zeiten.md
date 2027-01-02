# Gipfelbuch: Zeiten hoch, offene Orte auf der Route, Baustein fürs Jahr

PR 2871 · 01.01.2027 · Auftrag: Noah «alles umsetzen» und «1-5a» (Thread «Gipfelbuch mit impeccable testen», Ideen a, b und c in einem PR, weil Noah das Bündeln kleiner PRs mit «a» freigegeben hat)

## Was ist neu
- **Zeiten hoch in einer Linie (Idee b):** Auf der Seite eines Ortes, den du mehr als einmal hochgefahren bist, steht unter «Besuche» eine Linie mit jeder Zeit hoch (Jahr und Zeit, die schnellste grün) und ein Satz, ob die letzte Zeit schneller oder langsamer war.
- **Offene Orte auf der Route (Idee a):** Unter der Karte einer geplanten Tour steht eine ruhige Zeile: «1 Ort auf dieser Route fehlt dir in «Pässe über 2000 m»: Furkapass.» mit dem Link «Sammlungen ansehen». Sie nennt Orte deiner Sammlungen, an denen die Route vorbeiführt und die noch nicht in deinem Gipfelbuch stehen.
- **Baustein fürs Jahr (Idee c):** Ein Baustein «Gipfelbuch 2026» für den Jahresrückblick «Mein Jahr»: Besuche und Orte, neue Orte, höchster Punkt, Höhenmeter, wärmster und kältester Tag, Lieblingsmonat. Er ist noch auf keiner Seite zu sehen: «Mein Jahr 2026» baut ihn ein, sobald die Seite online ist.

## Was fällt weg oder rutscht tiefer
- Nichts. Die Zeit hoch bei jedem Besuch und die Kachel «schnellste Zeit hoch» bleiben. Ohne Lücke, ohne Route und bei vergangenen Touren gibt es keine Zeile auf der Tour-Seite.

## Selbst entschieden
- Eine Linie aus Text statt eines Diagramms (zwei bis fünf Zeiten); keine Linie bei nur einer Zeit.
- Eine Zeile unter der Karte statt einer Karte über dem Inhalt (Content first); dieselben 600 m wie beim Finden auf Fahrten; ausgeblendete Sammlungen und eigene Listen zählen nicht.
- Ein Baustein statt einer eigenen Gipfelbuch-Jahr-Seite, weil es nur einen Jahresrückblick geben soll (Noah «1a» im Thread «Mein Jahr 2026»); der Baustein lädt seine Daten selbst.
- Fertig-Regel: keine eigene Seite und kein neuer Eintrag in `features.js`; bei Idee c gehören Seite, Absprung und «Gut zu wissen» zur Seite «Mein Jahr».
- Selbsterklärend? Ja: jede Zeile sagt in einem Satz, was sie vergleicht oder was fehlt; nichts über dem Inhalt, nichts schlechter.
- Eine News-, Release- und Decision-Datei für alle drei Teile, damit der Merge eine Version bekommt.

## Entscheide (eigene Datei `docs/decisions/gipfelbuch-zeiten.md`)
- 01.01.2027: Zeiten hoch als eine Linie, offene Orte auf der Route, Baustein `GipfelJahr`

## Stand im Plan (roadmap.md / vorhaben.md)
- Gipfelbuch: Ideen a, b und c gebaut; Idee c sichtbar mit der Seite «Mein Jahr 2026».

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Gipfelbuch › einen Ort mit mindestens zwei Besuchen mit Zeit hoch öffnen: unter «Besuche» steht die Linie, die schnellste ist grün, darunter der Satz.
2. Eine geplante Tour mit Route über einen Pass öffnen, den das Gipfelbuch noch nicht hat: unter der Karte steht die Zeile; «Sammlungen ansehen» öffnet die Sammlungen.
3. Der Baustein «Gipfelbuch 2026» ist noch nirgends eingebaut; die Prüfung kommt mit der Seite «Mein Jahr 2026».
