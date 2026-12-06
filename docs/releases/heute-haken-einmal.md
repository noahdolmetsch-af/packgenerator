# Jeder Haken nur einmal auf Heute

Auftrag: Noah «1-5a» (05.12.2026) nach dem impeccable-Test der Seite Heute. Entscheid: `docs/decisions/heute-haken-einmal.md`.

## Was ist neu
- Heute: Steht ein Haken im Block «Heute abhaken», hat er keine eigene Zeile mit Wochenkreisen mehr, keine Wahl in «Heute baden oder Sauna?» und keine Zeile in «Was mir gut tut». Die Wochenkreise zeigt das Fenster beim langen Druck auf eine Kachel (sieben Kreise der letzten Tage).
- Heute, Karte «Dein Gestern»: nur Kacheln mit Wert; ohne jeden Wert steht die Zeile «Gestern: nichts gemessen».
- Heute, Karte «Dein Gestern» bei 320 px: kein Text mehr abgeschnitten.

## Was fällt weg oder rutscht tiefer
- Die eigenen Gewohnheitszeilen der Aktivitäten (Freunde, Gym, Kaltwasser) → die Kachel im Raster und die Kreise der letzten 7 Tage im Fenster beim langen Druck.
- Die doppelten Wahlen in «Heute baden oder Sauna?» und Zeilen in «Was mir gut tut» → das Raster «Heute abhaken».
- Leere Kacheln mit «–» in «Dein Gestern» → die Zeile «Gestern: nichts gemessen».

## Selbst entschieden
- Der lange Druck (Rechtsklick am Computer) zeigt die Wochenkreise, weil der einfache Tipp abhakt.
- Die gerade gewählte Möglichkeit in «Heute baden oder Sauna?» bleibt stehen (Haken und Challenge gehören dort hin); die Zahl in «Was mir gut tut» zählt nur die übrigen Zeilen.
- Verglichen wird über den Namen, nicht über eine Verknüpfung.
- Das Fenster «Welche Gewohnheiten oben?» bietet Aktivitäten weiter an (sie erscheinen nur, wenn der Block «Heute abhaken» nicht auf Heute steht).
- Tests: neue Prüfung `tests/e2e/heute-einmal.spec.js`, `tests/haken.test.js`; ältere Prüfungen für die eigenen Zeilen der Aktivitäten gelten jetzt für Gewohnheiten aus «Das tut mir gut» (Noahs Entscheid).

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- 05.12.2026: jeder Haken nur einmal, Gestern nur mit Werten (siehe `docs/decisions/heute-haken-einmal.md`)

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Heute öffnen: «Freunde», «Gym» und «Kaltwasser» stehen nur noch im Raster «Heute abhaken», nicht mehr als eigene Zeile, in «Heute baden oder Sauna?» oder in «Was mir gut tut».
2. Eine Kachel im Raster lange drücken (am Computer Rechtsklick): oben stehen die Kreise der letzten 7 Tage.
3. Die Karte «Dein Gestern» zeigt keine leeren Kacheln mit «–»; am Handy bei kleiner Breite ist kein Wort abgeschnitten.
