# Schnee-Check bei den Tourenvorschlägen

PR · 10.12.2026 · Auftrag: Noah «2.3» (Ausbau der fünf stärksten Funktionen) und «1-7 alle umsetzen» (Abschlussprüfung A3); Thread «Mehr schwere MTB-Touren»

## Was ist neu
- Bei einer Tour, die höher führt als die Schneegrenze des Tages, steht unter dem Wetter eine Zeile: «Etwa 5 cm Neuschnee in den letzten zwei Tagen: ab etwa 1’100 m kann er noch liegen. Dein höchster Punkt liegt auf 2’100 m.» oder, wenn es an dem Tag selbst schneit, «Oben fällt Schnee: etwa 4 cm, ab etwa 1’100 m. …».
- Die Zeile steht auf der Tourseite («Wetter für diese Tour», für heute) und in der Liste unter der Ampel, neben «Nasse Wege». Ohne Schnee oben (trockener oder warmer Tag) steht nichts.

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Siehe `docs/decisions/schnee-check.md`. Keine neue Anfrage und nichts Neues auf dem Gerät: die vorhandene Wetter-Anfrage fragt eine Tageszahl mehr ab.
- Selbsterklärend: die Zeile sagt Menge, Höhe und höchsten Punkt in einem Satz; sie steht nur, wenn sie etwas zu sagen hat.

## Entscheide (eigene Datei `docs/decisions/schnee-check.md`)
- 07.12.2026: Noah wählte «2.3». 10.12.2026: «1-7 alle umsetzen».

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren › Träume › Tourenvorschläge, eine Tour öffnen, die über 1’500 m geht, an einem kalten Tag nach Niederschlag: unter «Wetter für diese Tour» steht die Schneezeile.
2. Dieselbe Tour an einem warmen, trockenen Tag: keine Zeile.
3. In der Liste steht die Zeile unter der Ampel derselben Tour.
