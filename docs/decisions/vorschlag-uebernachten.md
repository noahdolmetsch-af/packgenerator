# Tourvorschlag: Übernachten und mitnehmen

- 06.12.2026, Noah: «was könnten wir hier noch zusätzlich tun? vielleicht übernachtungsmöglichkeiten (start/ziel oder bei mehrtägigen touren)», danach «1-4» auf die vier Vorschläge des Threads:
  1. **Übernachten:** Karte «Wo schlafen» mit Hotels, Gasthäusern, Hostels, Ferienwohnungen, Campingplätzen und Hütten (OpenStreetMap, dazu die SAC-Hütten der App) bis 3 km um den Start, das Ziel und bei Touren über mehrere Tage um jedes Etappenende (`unterkunft.js`, `Uebernachten.svelte`; `cuts` in `tage.js` merkt, wo die Etappen enden).
  2. **Brunnen und Werkstätten:** die Karte der Tourseite (`RoutePois.svelte`) steht auch auf der Vorschlagsseite; was sie findet, kommt mit in die Tour (`pois.<Tour>`).
  3. **Einkehr mitnehmen:** die Einkehr-Orte und, bei 25 km oder mehr ohne Einkehr, «Nimm Essen und Wasser mit» stehen in der Notiz der Tour (`einkehrNote`).
  4. **Kurze Variante planbar:** «Als Tour planen» auch für die kurze Variante (`variantTour`; die Tour trägt `fromVariant: 'short'`).
- Kosten und Daten: nichts kostet. Eine Anfrage an die freien Overpass-Server pro Tour, 30 Tage auf dem Gerät gemerkt (nicht in Backups, nicht synchronisiert); es geht nur die öffentliche Tour hinaus. Eine Tagestour fragt erst nach einem Tipp, eine Tour über mehrere Tage sofort. Preise und freie Betten kennt die App nicht; sie bucht nichts, es gibt nur einen Link (SAC-Hüttenreservation, bei den anderen die Suche bei Booking mit dem Namen, nur nach einem Tipp).
- Selbst entschieden: Die Packliste selbst bleibt unverändert («Essen und Wasser» steht in der Notiz der Tour); die Einträge der Packliste gehören dem Packen-Thread und hängen an Taschen und Gruppen.
