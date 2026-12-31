# Strecke ohne Antwort ist keine Lücke

31.12.2026 · Anlass: Noahs La-Gloria-Test am Handy (291 km, «Für 184 von 291 km … nicht geantwortet», Wasser-Lücke km 109 bis 162 trotz fehlender Daten)

- Kilometer ohne Antwort des Kartendienstes sind «nicht bekannt». `loadPois` (`route/pois.js`) schreibt sie als `holes` (km der Tour, auf 0.1 gerundet) in den Eintrag; `supplyGaps` (`orte/versorgung-luecke.js`, Parameter `holes`) schneidet Strecken an den Lücken ab. Ein Eintrag ohne `holes`, aber mit `partial`, nennt keine Strecke.
- `onlyHoles`: «Nochmals suchen» und das automatische Nachfragen fragen nur die Stücke, die eine Lücke berühren, und führen die Orte zusammen (je Ort-Nummer einmal, nach km); der Untergrund der übrigen Stücke bleibt.
- Pause: bei mehr als `LONG_TOUR_PIECES` (6) Stücken `PIECE_PAUSE_MS` (700 ms) zwischen zwei Stücken. Annahme, nicht belegt.
- Verworfen: unbeantwortete Strecken als «vermutlich ohne Versorgung» zu warnen (falsche Sicherheit in beide Richtungen).
