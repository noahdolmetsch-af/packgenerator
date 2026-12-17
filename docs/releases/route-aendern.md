# Route ändern

PR · 16.12.2026 · Auftrag: Noah «1 2 4 5» (Routenplanung ausbauen, Idee 2); Thread «Mehr schwere MTB-Touren»

## Was ist neu
- Unter der Karte der Route einer Tour steht «Route ändern». Es öffnet ein Fenster mit der Karte: Tippe einen Ort, wo die Route durchführen soll, und tippe «Weg über diesen Ort planen».
- Der Velo-Router plant das Stück um diese Stelle neu (etwa 2 km davor bis 2 km danach), der Rest der Route bleibt. Das Fenster zeigt die neue Linie und was sich an Länge und Höhenmetern ändert.
- «Diese Route übernehmen» legt die neue Route in die Tour; auf der Seite der Tour lässt es sich rückgängig machen. Danach kannst du den nächsten Ort setzen.
- Die Fahrart (Strasse, Gravel, Mountainbike) beginnt mit der, die zum Velo der Tour passt; Stücke, die du als schlecht markiert hast, meidet der Router.

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Siehe `docs/decisions/route-aendern.md`.

## Entscheide (eigene Datei `docs/decisions/route-aendern.md`)
- 16.12.2026: Noah «1 2 4 5».

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Eine Tour mit GPX-Route öffnen (Planen).
2. Unter der Karte «Route ändern» antippen, einen Ort neben der Route tippen, «Weg über diesen Ort planen».
3. Länge und Höhenmeter im Fenster ansehen, «Diese Route übernehmen» tippen; die Karte der Tour zeigt die neue Linie.
4. Auf der Seite der Tour rückgängig machen.
