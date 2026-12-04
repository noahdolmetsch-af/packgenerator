# Wetter-Seite klarer

PR #<Nummer> · 04.12.2026 · Auftrag: Noah 04.12.2026 «Warteliste sofort aufheben … zeig mir zuerst bilder» (Thread «Wetter-Seite verbessern»); Grundlage: die Liste vom 25.11.2026 (Fehler 2, 3, 6, 8, 9 und Verbesserungen 14, 15)

## Was ist neu
- Reiter «Jetzt»: Nach «Heute» kommen «Regen in den nächsten 3 Stunden» und «Die nächsten Stunden». Schneefallgrenze, Nebelgrenze und Temperaturen nach Höhe stehen in der eigenen Karte «Schnee, Nebel und Höhe» darunter (vorher mitten in der Karte «Heute»).
- Die Orts-Karte ist kleiner: Name, «Wohnort ändern» und die Suche in zwei Zeilen. Der einzelne Knopf «Wohnort» fällt weg, wenn es nur einen Ort gibt (er bleibt, wenn auch «Nächste Tour» zur Wahl steht).
- Der Regenstreifen der nächsten 3 Stunden zeigt bei Trockenheit kurze, deutlich sichtbare Balken statt eines leeren Streifens.
- Eine Zahl statt «5–5 °C», wenn Tiefst- und Höchstwert gleich sind (`src/lib/wetter/grad.js`, überall auf der Wetter-Seite und in den Wetterzeilen von Heute und Tour).
- Der Knopf unter dem Regenstreifen heisst «Zum Radar» (vorher «Landi-Regenradar im Fenster», er öffnete aber kein Fenster, sondern wechselte nur zum Reiter «Radar und Kameras»).

## Was fällt weg oder rutscht tiefer
- Die Zeile «Zürisee 9.6 °C · eisig» in der Karte «Heute» fällt weg; die Karte «Zürisee» weiter unten zeigt dasselbe.
- Schneefallgrenze, Nebelgrenze und Temperaturen nach Höhe rutschen aus der Karte «Heute» tiefer (hinter «Regen» und «Die nächsten Stunden»); Nachttemperatur rutscht hinter diese Karte.

## Selbst entschieden
- Noah hat die fünf a/b-Fragen vom 25.11.2026 nie beantwortet (am 26.11. kam die Seite auf die Warteliste). Ich habe die ★-Empfehlungen genommen, aber **nur den Teil, der ohne Risiko geht**: Reihenfolge und kleinere Karten statt des zugeklappten Abschnitts «Höhe und Nacht» (a). Ein zugeklappter Abschnitt hätte acht Tests der Höhen- und Nebel-Blöcke betroffen; er kann als eigener Schritt folgen.
- Die Reiter am Handy brechen weiter in zwei Zeilen um (Fund 5 der Liste): vier Reiter passen nicht in eine Zeile, ohne «Radar und Kameras» zu kürzen (`docs/namen.md`).
- Radar in der App (Frage 1a) und «Wetter meiner letzten Fahrten» (Frage 4a) sind eigene Themen und kommen als eigene PRs.
- «Gehört zu» steht seit PR 1811 im «?»-Fenster (Fund 4 der Liste ist damit schon erledigt).

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- Wetter-Seite: Paket 1 «klarer» fertig; offen: Radar in der App, Rückblick, zugeklappter Abschnitt «Höhe und Nacht».

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Wetter öffnen: unter «Heute» kommen der Regenstreifen und «Die nächsten Stunden», danach «Schnee, Nebel und Höhe».
2. An einem trockenen Tag zeigt der Streifen der nächsten 3 Stunden kurze Balken.
3. Die Orts-Karte zeigt «Wohnort ändern» in der Zeile des Namens; «Wohnort ändern» öffnet das Fenster wie bisher.
4. Planen: ein kurzes Fahrt-Fenster zeigt «5 °C», nicht «5–5 °C».
