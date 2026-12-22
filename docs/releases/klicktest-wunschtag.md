# Klicktest 2.5: Wetter am Wunschtag

PR folgt · 22.12.2026 · Noah «einverstanden mit allem 1-5 inkl 2.4 4.2 2.5», Karte «a) Der gewählte Tag, sonst Wochenende»

## Was ist neu
- Jeder Tourenvorschlag und sein Detail zeigen eine Zeile mit dem Wetter eines Tages: «Sa. 26.12.: trocken, 3 bis 7 °C, Wind schwach».
- Der Tag folgt dem Chip «Wetter?»; ohne Wahl ist es das nächste Wochenende (höchstens 7 Tage voraus).

## Was fällt weg oder rutscht tiefer
- Nichts. Die Zeile kommt dazu; ohne Vorhersage (offline) fehlt sie.

## Selbst entschieden
- Selbsterklärend ja; die Zeile ist kurz und steht in der Wetter-Gruppe der Karte, nicht über dem Inhalt. Überladen: eine Zeile mehr bei Vorhersage. Schlechter: nein.
- Fertig-Regel: Seite, Absprung und «Gut zu wissen» bestehen schon (Tourenvorschläge); kein neuer Eintrag in `features.js`.
- Temperatur ist die am Start (Tiefst/Höchst), nicht auf den höchsten Punkt gerechnet; das Detail nennt darunter weiter die Wochenliste.

## Entscheide (eigene Datei `docs/decisions/klicktest-wunschtag.md`)
- 22.12.2026: Tag aus dem Filter, sonst Wochenende.

## Stand im Plan (roadmap.md / vorhaben.md)
- Klicktest Tour-Reise: 2.5 erledigt; 2.4 (Tourenvergleich) folgt.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Tourenvorschläge öffnen: Jede Karte hat eine Zeile mit Tag, Himmel, Temperatur und Wind.
2. Im Filter «Wetter?» «Morgen» wählen: der Tag in der Zeile wechselt.
