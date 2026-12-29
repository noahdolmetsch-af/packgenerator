# Packen-Wetter von der Route (Runde 7, Noah «a» 29.12.2026)

Thread «Widersprüche auf der ganzen Live-Seite finden und beheben». Fund: Bei Touren mit Route, aber ohne Startort, sagte Packen «Nach dem Monat. Wird genauer, sobald die Vorhersage da ist.» (z. B. −2–4 °C), während «Wetter entlang der Route» eine Vorhersage von 5–12 °C zeigte. Grund: Die Vorhersage der Tour wird nur gespeichert, wenn die Tour einen Ort hat; eine Route, die nicht aus einer Datei kam (gespeicherte Tour, Vorschlag, Kopie), setzte keinen.

## Was ist neu
- Eine Tour mit Route, ohne Ort und mit Startdatum innerhalb der 16 Tage Vorhersage nimmt den Start der Route als Wetter-Ort («Start von …», wie bei einer Route aus einer Datei) und lädt die Vorhersage dieses Ortes (`needsRoutePlace`/`routePlace` in `src/lib/pack/routeplace.js`, Wirkung in `src/pages/Pack.svelte`, still und ohne neue Zeile «Geändert»). Packen packt dann für diese Vorhersage; eine von Hand gewählte Witterung (`wxTouched`) bleibt unberührt.
- `TripRoute.svelte` nutzt denselben Helfer für den Start der Route aus einer Datei.

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Selbsterklärend: keine neuen Texte, keine neuen Blöcke; der Ort steht unter «Vorhersage» im Tourfenster und kann geändert werden.
- Nur wenn die Tour in Reichweite der Vorhersage liegt und das Gerät online ist; sonst bleibt «Nach dem Monat» (ehrlich, wie bisher).

## Entscheide (eigene Datei `docs/decisions/packen-route-wetter.md`)
- 29.12.2026: Noah «a) Ja, wie bei Touren mit Ort (★)».

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge)
1. Eine Tour mit Route (GPX), ohne Startort, die in den nächsten 16 Tagen beginnt, in Packen öffnen: unter den Wetter-Chips steht «Aus der Wettervorhersage», nicht «Nach dem Monat».
2. Tourfenster › Vorhersage: Der Ort heisst «Start von …» und lässt sich ändern.
