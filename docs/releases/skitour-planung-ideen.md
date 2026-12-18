# Skitouren: Bulletin gegen die Route, Zug zum Start, Karte offline, Wetter der letzten drei Tage

PR · 18.12.2026 · Auftrag: Noah «1, 2, 3 4 und 6 alle» (Thread «Skitouren-Vorschläge»); hier die Ideen 1 bis 4, Idee 6 folgt nach einer Datenfrage

## Was ist neu
- **Bulletin und deine Route** (Karte in «Skitour planen», bei Touren mit Route): Höhe und Expositionen aus dem Bulletin eintippen (`trip.ski.plan.zoneFrom`, `trip.ski.plan.aspects`); die App zählt die Meter der Route, die dort steiler als 30° sind (`terrain.js`, dieselbe Ladung wie «Steilheit der Route»). Nur eine Zählung, keine Wertung.
- **Zug zum Start und zurück**: ein Tipp auf «Fahrplan nachschlagen» fragt den öffentlichen Fahrplan (transport.opendata.ch) nach der Haltestelle beim Start, den ersten Zügen vom Heimbahnhof und der letzten gefundenen Verbindung zurück. «Als «Abfahrt» übernehmen» und «Als «Letzter Zug zurück» übernehmen» tragen die Zeit ein; nichts füllt sich allein. Gesendet wird nur der auf etwa 100 m gerundete Start der Route (ein Bergort), nie der Heimatort. Teile des Fahrplans (`vorschlaege/fahrplan.js`) werden mitgenutzt, der Heimbahnhof ist derselbe wie bei den Tourenvorschlägen.
- **Karte der Route offline**: eine zugeklappte Zeile, geöffnet lädt der bestehende Kasten «Karte offline» (Grösse zuerst).
- **Wetter der letzten drei Tage** einzeln (Neuschnee, Wind, Nullgradgrenze) auf der Routenseite, über den Zahlen der kommenden Tage; der Kasten heisst jetzt «Die Wetterzahlen».
- Neu: `ski/SkiZone.svelte`, `ski/SkiZug.svelte`, `ski/SkiOffline.svelte`, `skivorschlaege/skifahrplan.js`; geändert: `wetter.js` (`past`), `lawinen.js` (`ASPECTS`, `zoneHeight`).

## Was fällt weg oder rutscht tiefer
- Der Kasten «Die Zahlen der nächsten Tage» heisst «Die Wetterzahlen» (er zeigt jetzt auch die letzten Tage).

## Selbst entschieden
- Der Fahrplan wird nur auf Tipp gefragt und nicht gespeichert (nur im Speicher der Seite), damit keine neue Datenablage entsteht.
- Die letzte Verbindung ist die späteste unter den 16 nächsten ab 15:00: «letzte gefundene», nicht «letzte des Tages».
- Die Wettersätze bleiben Zahlen eines Modells, nie eine Wertung.
- Datenänderung: zwei neue Felder in `trip.ski.plan` (Zahl und Liste); alte Touren bleiben unverändert.
- Selbst-erklärend geprüft: je Karte eine Hauptsache, alles unter der Gefahrenstufe und über «Fertig», die Offline-Karte zugeklappt.

## Entscheide (eigene Datei `docs/decisions/skitour-planung-ideen.md`)
- 18.12.2026: Noahs «1, 2, 3 4 und 6 alle».

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Skitouren › Tour planen (Tour mit Route): «N» und «NO» antippen, 2400 eintippen: eine Zeile zählt die Meter über 30°.
2. «Fahrplan nachschlagen» (Heimbahnhof vorher unter Tourenvorschläge setzen): Haltestelle, Züge und letzte Verbindung; «Als «Abfahrt» übernehmen» trägt die Zeit in «Dein Morgen» ein.
3. «Karte der Route offline behalten» öffnen: der Kasten mit Grösse erscheint.
4. Tourenvorschläge › Skitouren › eine Route: «Die Wetterzahlen» mit «Die letzten drei Tage».
