# Favoriten mit Zahlen von heute

PR folgt (Nummer beim Öffnen) · 27.11.2026 · Auftrag: Noah «1, 2, 3, 4» (Punkt 1) im Thread «Lieblingsinhalte besser sichtbar machen»

## Was ist neu
- Die zweite Zeile einer Favoriten-Karte auf Heute zeigt jetzt, wie es steht, wenn der Favorit eine Seite mit Stern am Titel ist: der Packtag (`#/pack`, `#/pack?day`) zeigt «12 von 20 gepackt» (nächste Tour, Zählung wie auf der Seite: `trip.entries`, gepackt = `packed`), die Pflegeseite eines Velos (`#/bikes?…&bike=<id>`) zeigt «Kette in 80 km» oder «Kette: 20 km überfällig» (`quickHints` aus `src/lib/quickcare.js`, dieselbe Rechnung wie die Velo-Karten auf Heute). Reine Rechnung in `src/lib/quick/favlive.js`, Test in `tests/favcards.test.js`.
- Deine eigene Notiz an einem Favoriten geht vor; eine Funktion oder eine andere Seite bekommt keine Zeile.
- Views der Packseite und einer Velo-Seite tragen das Rucksack- oder das Velo-Symbol (statt des Pfeils) und damit die Farbe ihres Bereichs.

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- «Packliste x von y» gilt für die **nächste Tour** (`nextTrip`), nicht für die Tour, die auf der Seite gerade offen ist: Heute kennt keine «offene» Tour. Ein Favorit mit Adresse einer bestimmten Tour gibt es nicht (die Packseite wählt ihre Tour nicht über die Adresse).
- Am Handy hat die Packseite am Titel keinen freien Platz für den Stern (neben dem Titel steht der Stift): dort lässt sich der Packtag noch nicht merken. Folge-PR: Stern an der Packseite (Kopfzeile oder «…»-Menü, nicht als Karte über dem Inhalt). Offen bei Noah.
- Keine neue Karte und keine neue Zeile über dem Inhalt (Content first).

## Entscheide (eigene Datei `docs/decisions/favoriten-mit-leben.md`)
- 27.11.2026: Favoriten-Karten mit Live-Zeile für Packtag und Velo-Pflege

## Stand im Plan (roadmap.md / vorhaben.md)
- Keine Änderung. Weiter: Stern an der Packseite am Handy, Stern an Tour, kleiner PR «Bewährtes», Suche (Schritt 4).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Am Computer: Packtag einer Tour mit Liste öffnen, auf den Stern am Titel tippen, dann Heute öffnen: die Karte zeigt «n von m gepackt».
2. Velopflege eines Velos öffnen, auf den Stern am Titel tippen, Heute öffnen: die Karte zeigt «Kette in n km» oder «Kette: n km überfällig».
3. An der Karte stehen das Rucksack- beziehungsweise das Velo-Symbol.
