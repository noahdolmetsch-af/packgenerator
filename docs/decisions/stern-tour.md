# Stern «Muss» auf der Tour-Seite

31.12.2026 · Auftrag: Noah «7d» (29.12.2026; «fortfahren mit teil 4-6» am 31.12.2026; Thread «Verpflegung entlang der Rennstrecke zeigen»; Vorgeschichte `docs/decisions/live-sterne.md`, Stern am Ort 13.12.2026)

- Noah «7d»: der Stern «Muss» auf der Tour-Seite (bisher nur Rennen › Routenbuch), in den FIT-Kurs für den Garmin Edge und zuerst in Live «Rast suchen».
- Kein zweiter Speicher: derselbe Stern (`orte/sterne.js`, `StarButton`, Einstellung `ort-sterne`); Schlüssel ist die OpenStreetMap-Nummer des Ortes (`node/123`), dieselbe in Karte, Routenbuch und Live.
- Kurs: `gpxstops.js` `stopsOf` nimmt `star` mit; ein Stern «Muss» passt durch den Arten-Filter, bei zu vielen Punkten bleiben Sterne zuerst, die Namen beginnen mit dem Zeichen des Sterns (`starName`, gleiche Zeichen wie `TIER_MARK`).
- Live: nichts geändert, `live/rast.js` stellt Sterne seit 13.12.2026 voran (Test dazu in `tests/stern-tour.test.js`).
- Selbst entschieden: der Tipp setzt «Muss»; Stufen und Notiz bleiben im Routenbuch.
