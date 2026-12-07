# Touren: eine Liste statt Karten und «Geplant»

PR · 07.12.2026 · Auftrag: Noah «4a» (Browser-Rundgang, Fund 4; Thread «Mehr schwere MTB-Touren», im Paket Touren + Velos)

## Was ist neu
- Auf der Übersicht Touren stehen die Touren nur noch einmal: in der Liste «Geplant». Die Karten «Packen» oben (dieselben Touren mit «Weiter mit Route») sind weg.
- In der Zeile einer Tour mit Starttag steht der Hauptknopf mit dem nächsten Schritt («Weiter mit Route», «Weiter mit Körper», «Packliste beginnen» …), derselbe wie auf Heute; daneben «Öffnen» (Computer) und bei einem Rennen der Weg zur Rennseite.
- «Offene Rückblicke» steht oben nur noch, wenn eine Tour auf ihren Rückblick wartet. Vorher stand dort auch «Nichts offen. Jede gezeigte Tour hat ihren Rückblick.»

## Was fällt weg oder rutscht tiefer
- Die Karte «Neue Tour» unter den Pack-Karten; der Knopf «Neue Tour» im Kopf von «Geplant» bleibt.
- Der Fortschrittsring; der Balken «x von n gepackt» in der Zeile bleibt.
- Die leere Karte «Offene Rückblicke».

## Selbst entschieden
- Siehe `docs/decisions/touren-eine-liste.md`.
- Selbsterklärend: Die Seite fängt mit den Touren an und zeigt jede einmal; was zu tun ist, steht als ein Knopf in der Zeile.

## Entscheide (eigene Datei `docs/decisions/touren-eine-liste.md`)
- 07.12.2026: Noah «4a».

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren › Übersicht: die geplanten Touren stehen nur in «Geplant», nicht noch einmal als Karten darüber.
2. In einer Zeile auf den Hauptknopf («Weiter mit …») tippen: die Seite des nächsten Schritts öffnet.
3. Wenn keine Tour auf einen Rückblick wartet, fehlt die Karte «Offene Rückblicke».
