# Nacht auf der Tour: «24 h offen» und «zu, wenn du ankommst»

31.12.2026 · Auftrag: Noah «5d» (29.12.2026; «fortfahren mit teil 4-6» am 31.12.2026; Thread «Verpflegung entlang der Rennstrecke zeigen»; Vorgeschichte in `docs/decisions/versorgung-tour-karte.md`)

- Noah «5d»: Chip «24 h offen» (Tankstellen/Geldautomaten), wenn der Plan dich nachts dorthin bringt, und die Warnung «zu, wenn du ankommst» auf der Tourenkarte.
- Eine Rechnung: `src/lib/orte/versorgung-nacht.js` (`is24h`, `ridesAtNight`, `shutIds`); die Ankunft kommt aus `arrivalOf` (`orte/versorgung-karte.js`), die Öffnung aus `openOnArrival`. Die Karte (`RoutePois.svelte`) meldet die geschlossenen Orte über `onshut` an die Tour-Karte, die sie auf Karte und Profil gibt.
- Nacht = 22 bis 6 Uhr an einer Stichprobe der Strecke (alle 5 km und das Ende).
- Selbst entschieden: Geldautomaten werden nicht gesucht (heutige Suche kennt sie nicht; eigene Frage, falls gewollt).
- Verworfen: den Chip immer zu zeigen (er wäre bei Tagesfahrten Rauschen).
