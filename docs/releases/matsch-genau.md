# Matsch genau sagen

PR · 12.12.2026 · Auftrag: Noah «1-5a» (Ausbau der Tourenvorschläge, Idee 2); Thread «Mehr schwere MTB-Touren»

## Was ist neu
- Nach mindestens 5 mm Regen in den zwei Tagen davor sagt die Wetterzeile einer Tour nicht nur «Wurzeln und Steine sind rutschig», sondern nennt die Kilometer: «Etwa 14 km Singletrail sind rutschig, der Rest fährt sich gut.» Ist fast die ganze Tour Singletrail, steht das. Eine Tour ohne Singletrail sagt wie bisher, dass sie gut fahrbar bleibt (mit einem Hinweis, wenn doch etwa 2 km oder mehr Singletrail drin sind).

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Siehe `docs/decisions/matsch-genau.md`. Keine neue Anfrage und keine neuen Daten: gerechnet wird aus dem Anteil Singletrail der Tour und der Länge.
- Selbsterklärend: dieselbe Zeile wie bisher, nur genauer; nichts neu über dem Inhalt.

## Entscheide (eigene Datei `docs/decisions/matsch-genau.md`)
- 12.12.2026: Noah «1-5a».

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Tourenvorschläge öffnen, an einem Tag nach Regen eine Tour mit viel Singletrail ansehen: die Wetterzeile nennt die rutschigen Kilometer.
2. Die Tour öffnen: dieselbe Zeile steht unter «Wetter für diese Tour».
3. Eine Kies- oder Asphalttour: «gut fahrbar».
