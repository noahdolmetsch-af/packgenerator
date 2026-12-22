# Klicktest 2.4: Touren nebeneinander vergleichen

PR folgt · 22.12.2026 · Noah «einverstanden mit allem 1-5 inkl 2.4», Karte «c) Beides»

## Was ist neu
- Im ⋯ jedes Tourenvorschlags (Liste und Merkliste) gibt es «Vergleichen». Bis zu drei Touren; eine Leiste über der Liste öffnet die Tabelle.
- Die Tabelle zeigt Länge, Anstieg, Zeit mit deinem Tempo, Anreise, Neu für dich und das Wetter am Wunschtag nebeneinander.

## Was fällt weg oder rutscht tiefer
- Nichts. Im ⋯ einer Karte steht «Vergleichen» zuoberst; die Leiste erscheint nur, solange Touren markiert sind.

## Selbst entschieden
- Selbsterklärend ja (kurze Leiste mit Hinweis «Wähle noch eine Tour»), nichts überladen (keine neue Zeile auf den Karten, Leiste nur bei Markierung), nichts schlechter.
- Markieren im ⋯ statt eines Kästchens auf jeder Karte: dichte Karten bleiben unverändert (Handy-Dichte-Wächter).
- Gestapelt auf 2.5 (Wetter am Wunschtag): die Wetter-Zeile der Tabelle nutzt dessen Regel.
- Fertig-Regel: Seite, Absprung und «Gut zu wissen» bestehen schon (Tourenvorschläge); kein neuer `features.js`-Eintrag.

## Entscheide (eigene Datei `docs/decisions/klicktest-vergleich.md`)
- 22.12.2026: «c) Beides», Markieren im ⋯.

## Stand im Plan (roadmap.md / vorhaben.md)
- Klicktest Tour-Reise: 2.4 erledigt; damit sind alle Punkte der Liste gebaut.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Tourenvorschläge öffnen, bei zwei Karten ⋯ › «Vergleichen» wählen.
2. In der Leiste «Vergleichen» tippen: Die Tabelle zeigt beide Touren; «Herausnehmen» nimmt eine heraus.
