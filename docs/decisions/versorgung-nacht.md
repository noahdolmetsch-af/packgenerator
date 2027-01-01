# Nacht auf der Tour: «24 h offen» und «zu, wenn du ankommst»

31.12.2026 · Auftrag: Noah «5d» (29.12.2026; «fortfahren mit teil 4-6» am 31.12.2026; Thread «Verpflegung entlang der Rennstrecke zeigen»; Vorgeschichte in `docs/decisions/versorgung-tour-karte.md`)

- Noah «5d»: Chip «24 h offen» (Tankstellen/Geldautomaten), wenn der Plan dich nachts dorthin bringt, und die Warnung «zu, wenn du ankommst» auf der Tourenkarte.
- Eine Rechnung: `src/lib/orte/versorgung-nacht.js` (`is24h`, `ridesAtNight`, `shutIds`); die Ankunft kommt aus `arrivalOf` (`orte/versorgung-karte.js`), die Öffnung aus `openOnArrival`. Die Karte (`RoutePois.svelte`) meldet die geschlossenen Orte über `onshut` an die Tour-Karte, die sie auf Karte und Profil gibt.
- Nacht = 22 bis 6 Uhr an einer Stichprobe der Strecke (alle 5 km und das Ende).
- Selbst entschieden: Geldautomaten werden nicht gesucht (heutige Suche kennt sie nicht; eigene Frage, falls gewollt).
- Verworfen: den Chip immer zu zeigen (er wäre bei Tagesfahrten Rauschen).

## Dazu: Strecke ohne Antwort ist keine Lücke (31.12.2026)
31.12.2026 · Anlass: Noahs La-Gloria-Test am Handy (291 km, «Für 184 von 291 km … nicht geantwortet», Wasser-Lücke km 109 bis 162 trotz fehlender Daten)

- Kilometer ohne Antwort des Kartendienstes sind «nicht bekannt». `loadPois` (`route/pois.js`) schreibt sie als `holes` (km der Tour, auf 0.1 gerundet) in den Eintrag; `supplyGaps` (`orte/versorgung-luecke.js`, Parameter `holes`) schneidet Strecken an den Lücken ab. Ein Eintrag ohne `holes`, aber mit `partial`, nennt keine Strecke.
- `onlyHoles`: «Nochmals suchen» und das automatische Nachfragen fragen nur die Stücke, die eine Lücke berühren, und führen die Orte zusammen (je Ort-Nummer einmal, nach km); der Untergrund der übrigen Stücke bleibt.
- Pause: bei mehr als `LONG_TOUR_PIECES` (6) Stücken `PIECE_PAUSE_MS` (700 ms) zwischen zwei Stücken. Annahme, nicht belegt.
- Verworfen: unbeantwortete Strecken als «vermutlich ohne Versorgung» zu warnen (falsche Sicherheit in beide Richtungen).
