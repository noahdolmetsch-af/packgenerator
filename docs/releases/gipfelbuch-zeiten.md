# Gipfelbuch: Zeiten hoch in einer Linie

PR (Nummer folgt) · 01.01.2027 · Auftrag: Noah «alles umsetzen» und «1-5a» (Thread «Gipfelbuch mit impeccable testen», Idee b)

## Was ist neu
- Auf der Seite eines Ortes, den du mehr als einmal hochgefahren bist, steht unter «Besuche» eine Linie mit jeder Zeit hoch (Jahr und Zeit, die schnellste grün) und ein Satz, ob die letzte Zeit schneller oder langsamer war.

## Was fällt weg oder rutscht tiefer
- Nichts. Die Zeit hoch bei jedem Besuch und die Kachel «schnellste Zeit hoch» bleiben.

## Selbst entschieden
- Eine Linie aus Text statt eines Diagramms (zwei bis fünf Zeiten).
- Keine Linie bei nur einer Zeit (nichts zu vergleichen).
- Selbsterklärend? Ja: die Linie steht dort, wo die Besuche stehen, und sagt in einem Satz, was sie vergleicht; nichts Neues über dem Inhalt, nichts schlechter.
- Die Rechnung liegt an einer Stelle (`timesUp`), die auch der Jahresrückblick lesen soll.

## Entscheide (eigene Datei `docs/decisions/gipfelbuch-zeiten.md`)
- 01.01.2027: Zeiten hoch als eine Linie

## Stand im Plan (roadmap.md / vorhaben.md)
- Gipfelbuch: Idee b gebaut; Idee a (offene Orte auf der Route) und c (Jahresrückblick) folgen.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Gipfelbuch › einen Ort mit mindestens zwei Besuchen mit Zeit hoch öffnen.
2. Unter «Besuche» steht die Linie mit den Zeiten; die schnellste ist grün.
3. Der Satz darunter nennt den Unterschied der letzten Zeit.
