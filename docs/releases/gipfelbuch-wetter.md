# Das Wetter jedes Gipfeltags

PR (Nummer beim Öffnen) · 19.12.2026 · Auftrag: Noah «1b 2a 3a 4a 5a» (Thread «Gipfelbuch zum Sammelalbum ausbauen»), Paket 2 von 3, Daten-PR

## Was ist neu
- Das Gipfelbuch holt das Wetter jedes Besuchs selbst (Open-Meteo, gratis): Himmel, Temperaturen, Regen und Wind des Tages am Ort. Neue Besuche gleich nach dem Eintragen, alte ein paar auf einmal, wann immer das Buch offen ist und das Gerät online.
- Die Karten im Album zeigen das Wettersymbol (Sonne, Wolken, Nebel, Regen, Schnee, Gewitter) neben der Temperatur; der gezeichnete Berg nimmt die Farben des Tages (Nebel, Regen, Schnee).
- Die Seite eines Orts zeigt bei jedem Besuch «Teilweise bewölkt · 8 – 18 °C · trocken · Wind 22 km/h». Der Knopf «Wetter» erscheint nur noch, wenn das Holen nicht geklappt hat.

## Daten
- Neuer Eintrag `gipfelbuch-wetter` in den Einstellungen: `{ Besuch-ID: { v: 2, tmin, tmax, mm, code, wind } }` (`src/lib/gipfelwetter.js`). Das Buch selbst wird von der App nie geschrieben. Ein gelöschter Besuch verlässt den Eintrag beim nächsten Holen.
- Backup und Abgleich nehmen den Eintrag mit wie jede Einstellung; ein älteres Backup ohne ihn holt das Wetter einfach neu.
- Test mit einer Kopie von Noahs Backup vom 18.12.2026 (nicht im Repo, Antworten des Wetterdienstes im Test erfunden): 63 von 65 Besuchen bekommen ihr Wetter in 6 Runden (2 Orte ohne Koordinaten), 63 Anfragen, das Buch bleibt Byte für Byte gleich, der neue Eintrag ist etwa 4 KB gross, ein Neuladen fragt nichts mehr.

## Was fällt weg oder rutscht tiefer
- nichts (der Knopf «Wetter» bleibt als Rückfall, wenn das Gerät offline war).

## Selbst entschieden
- Eigener Eintrag statt im Buch (Grund in `docs/decisions/gipfelbuch-wetter.md`: Abgleich zweier Geräte).
- Höchstens 12 Besuche pro Runde, einer nach dem anderen; eine Runde ohne Verbindung hört auf, der Rest kommt beim nächsten Öffnen. Jeder Besuch wird pro Öffnen höchstens einmal gefragt (keine Schleife).
- Wörter des Himmels und Symbole wie auf der Strava-Seite (`skyOf` in `src/lib/touren/ridewx.js`), keine neuen Texte.
- Selbsterklärend-Prüfung: (1) das Symbol erklärt sich selbst, der Name des Wetters steht im Titel; (2) nicht überladen: ein Symbol statt des Thermometers, keine neue Zeile; (3) nichts schlechter: ohne Internet bleibt alles wie bisher.

## Entscheide (eigene Datei `docs/decisions/gipfelbuch-wetter.md`)
- 19.12.2026: Noah «3a».

## Stand im Plan (roadmap.md / vorhaben.md)
- Gipfelbuch: Paket 2 von 3 (danach Zeitraffer auf der Gipfel-Karte).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auswerten › Erreicht › Gipfelbuch mit Internet öffnen: nach einem Moment tragen die Karten ein Wettersymbol.
2. Eine Karte antippen: unter jedem Besuch stehen Himmel, Temperaturen, Regen und Wind.
3. Einen Ort von Hand eintragen: seine Karte bekommt kurz darauf das Wetter.
