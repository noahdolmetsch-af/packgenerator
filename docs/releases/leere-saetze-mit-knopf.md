# Vier Sätze ohne Knopf bekommen einen Knopf

Auftrag: Noah 04.12.2026 «a» (Thread «Wackel-Tests zuverlässig machen», Fund des Bausteine-Wächters). Zusammen mit dem reparierten Warten des Wächters (`bausteine-waechter-warten`).

## Was ist neu
- Sammlung › Fach «Nebelmeer»: die leere Zeile «Noch kein Nebelmeer-Tag …» hat den Knopf «Neuer Tag» (der Baustein «Leer», klein).
- Packen › Route: ohne Route hat die Zeile «Von Komoot, Garmin oder Strava …» den Knopf «GPX-Datei wählen»; er öffnet dieselbe Dateiwahl wie «GPX-Route».
- Packen › «Nachtbrille: noch nicht in deinem Material» (und Licht, Warnweste, Sonnencreme, Sonnenbrille, Gletscherbrille): die Zeile hat den Knopf «Neues Teil»; er öffnet das Fenster «Neues Teil» mit dem Namen und packt es nach dem Speichern ein, wie beim Suchfeld «Material hinzufügen».
- Packen › Ampel «Ready to go?»: die Zeile «Noch keine Vorhersage für diese Tage» ist antippbar und öffnet das Tour-Fenster, in dem der Startort steht, für den die Vorhersage kommt.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- «Neuer Tag» steht jetzt auch in der leeren Zeile, obwohl der gleiche Knopf im Kopf des Fachs steht: der Wächter verlangt den Knopf in der Zeile selbst, und die Zeile sagt «du kannst hier auch von Hand einen Tag hinzufügen».
- Für «Nachtbrille …» steht «Neues Teil» (Namensliste), nicht «hinzufügen»: dieses Wort steht nur im Eingabefeld einer Liste.
- Die Ampel-Zeile ohne Vorhersage führt ins Tour-Fenster und nicht auf «#/pack?day» wie die Zeile «Vorhersage weicht ab», weil dort schon der Startort fehlt.
- Keine neue Funktion im Katalog (`features.js`), keine neue Zeile in `docs/app-stand.md`: es sind vier Zeilen in bestehenden Orten.

## Entscheide (für decisions.md)
- Noah 04.12.2026 «a» (siehe `docs/decisions/leere-saetze-mit-knopf.md`).

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Sammlung ohne Nebelmeer-Tag: im Fach «Nebelmeer» steht «Neuer Tag»; ein Tipp öffnet das Fenster.
2. Eine Tour ohne Route: die Zeile über Komoot, Garmin und Strava hat «GPX-Datei wählen».
3. Packen einer geplanten Tour ohne Material «Nachtbrille»: «Neues Teil» öffnet das Fenster mit dem Namen.
4. Ampel «Bereit?»: die Zeile «Noch keine Vorhersage …» öffnet das Tour-Fenster.
