# Gipfelbuch im Jahresrückblick: der Baustein

PR (Nummer folgt) · 01.01.2027 · Auftrag: Noah «alles umsetzen» und «1-5a» (Thread «Gipfelbuch mit impeccable testen», Idee c)

## Was ist neu
- Ein Baustein «Gipfelbuch 2026» für den Jahresrückblick «Mein Jahr»: Besuche und Orte, neue Orte, höchster Punkt, Höhenmeter, wärmster und kältester Tag, Lieblingsmonat. Er ist noch auf keiner Seite zu sehen: «Mein Jahr 2026» baut ihn ein, sobald die Seite online ist.

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Ein Baustein statt einer eigenen Gipfelbuch-Jahr-Seite, weil es nur einen Jahresrückblick geben soll (Noah «1a» im Thread «Mein Jahr 2026»).
- Der Baustein lädt seine Daten selbst, damit die Seite «Mein Jahr» nichts nachrechnet.
- Fertig-Regel: Seite, Absprung, «Gut zu wissen» und Eintrag in `features.js` gehören zur Seite «Mein Jahr», nicht zum Baustein; leerer Zustand ist im Baustein (eine ruhige Zeile mit Link).
- Selbsterklärend? Ja: Titel, Beschriftungen und ein Link ins Gipfelbuch; nichts über dem Inhalt.

## Entscheide (eigene Datei `docs/decisions/gipfelbuch-jahr.md`)
- 01.01.2027: Gipfelbuch im Jahresrückblick als Baustein `GipfelJahr`

## Stand im Plan (roadmap.md / vorhaben.md)
- Gipfelbuch: Idee c als Baustein gebaut; sichtbar mit der Seite «Mein Jahr 2026».

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Der Baustein ist noch nirgends eingebaut; die Prüfung kommt mit der Seite «Mein Jahr 2026».
