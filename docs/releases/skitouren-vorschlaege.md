# Skitouren-Vorschläge

PR #<Nummer> · 01.12.2026 · Auftrag: Noah «1a 2a 3a 4a 5b» (Thread «Skitouren-Vorschläge inspirierend ausbauen»)

## Was ist neu
- Bei den Tourenvorschlägen (`#/trips/vorschlaege`) steht oben ein Umschalter «Mountainbike» und «Skitouren»; die Wahl bleibt auf dem Gerät. `#/trips/vorschlaege/ski` öffnet die Skiseite direkt.
- Gut 2’400 Skirouten aus dem offenen Datensatz «Skirouten» (© swisstopo, Schweizer Alpen-Club SAC). Quelle `swisstopo_sac`, nur Routen mit Gipfel, Aufstieg und Aufstiegszeit. Die Daten (ca. 600 KB) laden erst beim Öffnen.
- Oben die Route des Tages, darunter die Gruppen «Früh wieder zu Hause», «Hoch hinaus», «Mit Hütte, über Nacht» und «Etwas Neues» (nur mit Gipfelbuch). «Anderer Vorschlag» mischt neu.
- Jede Route sagt: Anfahrt ab Wohnort (sonst Zürich HB, eine Schätzung), Aufstieg, Aufstiegszeit nach SAC-Führer als Richtwert, Gründe als Tatsachen («nicht in deinem Gipfelbuch», «etwa dein üblicher Aufstieg»).
- Zahlen des Wetters für die nächsten drei Tage (Sonne, Neuschnee, Wind, Nullgradgrenze, Kälte auf Gipfelhöhe) von Open-Meteo; eine Anfrage für die sichtbaren Rasterzellen (0,25°, nur Kartenpunkte, nie der Wohnort), 3 Stunden gemerkt, offline mit Alter.
- «Als Skitour planen» (legt die Tour mit Route, Gipfel, Aufstieg und Höhen an), «Wunschtour» (neues optionales Feld `routeId` in den Wunschtouren, mit Link zurück zur Route), «Nicht für mich» (mit Rückgängig), GPX speichern, Links zum Lawinenbulletin (SLF), zur Karte mit Hangneigung und zum SAC-Tourenportal.
- Die Anfahrt hat am Anfang keine Grenze (Noah «5b»), der Filter kann sie einengen. Absprünge: Zeile «Tourenvorschläge» in Skitouren, Link in der Saison bei den Wunschtouren.

## Was fällt weg oder rutscht tiefer
- nichts. Die Mountainbike-Seite bleibt wie vorher, nur der Umschalter kommt oben dazu.

## Selbst entschieden
- Der Umschalter sitzt ganz oben im Seitenkopf, ausserhalb der Filterspalte der Mountainbike-Seite (wie mit dem Mountainbike-Thread abgesprochen, damit kein Konflikt entsteht).
- Gruppe «Etwas Neues» zeigt sich erst, wenn das Gipfelbuch oder eine Skitour einen Gipfel kennt.
- «Gut zu wissen» (Fertig-Regel 3) entfällt: die Seite hat keine Karte «Was du hier tun kannst» (nicht in `ON_PAGES`).
- `toggleWish` behält `routeId`, wenn eine Wunschtour abgehakt und wieder zurückgenommen wird.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- 01.12.2026: keine Beurteilung von Lawinen, Gelände oder Wetter, nur Zahlen und ein Link (`docs/decisions/skitouren-vorschlaege.md`)

## Stand im Plan (roadmap.md / vorhaben.md)
- Skitouren ausbauen: Teil 1 «Vorschläge» gebaut; der Rest des Skitouren-Bereichs folgt mit eigenem Steckbrief.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Skitouren öffnen, «Tourenvorschläge» antippen: oben steht die Route des Tages.
2. «Anderer Vorschlag» antippen, dann eine Route öffnen: Zahlen des Wetters und der Satz «Das ist keine Beurteilung» stehen da.
3. «Als Skitour planen»: der Plan öffnet sich mit Gipfel und Aufstieg.
4. Oben «Mountainbike» antippen: die Seite sieht aus wie vorher.
