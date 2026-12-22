# Vier Wackler vom Bündler (22.12.): Wochenkarte, Packliste, Packenstrom, Live-Karte

Auftrag: Wackler vom Bündler (Reparatur, Tests-Thread, PR 2634). Kein Test wird gelockert, kein festes Warten, keine Frist verlängert, die App bleibt unverändert.

## Was ist neu
- `tests/e2e/woche.spec.js:130` («Woche: a tap on a day of the week card …», Handy): Der Test tippte auf `[data-week-day]`, während die Wochenkarte ihre Zellen noch verschob (Pläne und Haken kommen nach den Tageszellen). Das Tippen traf dann den Nachbartag (Adresse `?day=…14` statt `…15`). Lokal vorher 3 von 30 rot, nachher 20 von 20 grün. Der Test tippt jetzt erst, wenn die Zellen 10 Bilder lang an derselben Stelle stehen (keine Zeit, sondern Zustand).
- `tests/e2e/pruefaelle-packliste.spec.js:874` (PF15, Handy) und `tests/e2e/packenstrom.spec.js:49`: Ein Fenster (`<dialog>`) macht beim Schliessen einen Schritt im Verlauf zurück. Gibt der Test vorher eine neue Adresse ein, macht dieser Schritt die Adresse rückgängig, das Fenster oder der Knopf erscheint nie (90 s Wartezeit). Beide Tests warten jetzt, bis `history.state.pgDialog` leer ist, bevor sie die Adresse öffnen. 20 von 20 grün.
- `tests/e2e/livequellen.spec.js:114`: Der Prüfpunkt auf der Karte wurde einmal gemessen, solange die Karte noch klein war; blieb er unter der oberen Leiste, war `onMap` 10 s lang falsch. Der Punkt wird bei jedem Blick aus der aktuellen Kartenbox neu bestimmt; bei Rot nennt die Meldung, welche Elemente über dem Punkt liegen. Lokal nie rot (0 von 30), die Ursache ist darum eine begründete Annahme, kein Beweis; auf der Wackelliste bleibt der Eintrag «beobachten».
- `pruefaelle-packliste.spec.js:948` (PF16) war der alte Bruch von PR 2595 und ist mit PR 2610 behoben.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Nur Tests geändert, die App nicht.

## Entscheide (für decisions.md)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts von Hand: die nächsten vollen Läufe zeigen die vier Tests grün.
