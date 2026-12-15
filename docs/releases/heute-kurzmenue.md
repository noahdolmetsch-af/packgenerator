# Kurzmenü an jedem Teil von Heute

Paket 3 von 3 · 14.12.2026 · Auftrag: Noah «1-5a», Frage 2a (Thread «Heute frei anordnen und aufräumen»)

## Was ist neu
- Hat jemand eine eigene Reihenfolge, öffnet ein Rechtsklick (Computer) oder langes Drücken (Handy) auf einen Teil von Heute das Menü der App: Nach oben, Nach unten, Ganz nach oben, Ausblenden und «Verschieben …» (öffnet das Fenster «Heute anpassen»). Es erscheint als kleines Fenster in der Mitte (Computer) oder von unten (Handy).
- Das Menü der App (`ui/itemverbs.js`) kennt drei neue Wörter: Nach oben, Nach unten, Ganz nach oben (zwischen «Verschieben …» und «Ausblenden»).

## Was fällt weg oder rutscht tiefer
- Nichts. Ohne eigene Reihenfolge öffnet langes Drücken auf eine Kachel weiter das Fenster «Heute anpassen».

## Selbst entschieden
- Selbsterklärend, nicht überladen, nichts schlechter (Block 1): kein neuer Knopf auf den Karten, damit Heute ruhig bleibt; der Weg über das Fenster am Ende von Heute bleibt der sichtbare. Das Kurzmenü ist die schnelle Abkürzung.
- Das Menü zeigt «Nach oben» und «Ganz nach oben» nicht beim ersten Teil, «Nach unten» nicht beim letzten.
- Am Computer erscheint es als kleines Fenster (`MoreActions` neue Eigenschaft `sheet`), weil eine Karte ohne eigenen «…»-Knopf keinen Platz hat, an dem die Liste hängen könnte.

## Entscheide (eigene Datei `docs/decisions/heute-kurzmenue.md`)
- 14.12.2026: Kurzmenü wie in «1-5a» 2a.

## Stand im Plan (roadmap.md / vorhaben.md)
- Heute frei anordnen: alle drei Pakete gebaut.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Öffne Heute, tippe am Ende «Heute anpassen», verschiebe einen Teil einmal, tippe «Fertig».
2. Rechtsklick (Handy: länger drücken) auf eine Karte: das Kurzmenü öffnet sich. «Nach unten» wählen: die Karte rutscht eine Stelle.
3. «Ausblenden» wählen: die Karte ist weg und wartet im Fenster «Heute anpassen» unter «Ausgeblendet».
