# Seitengrösse zählt nur die Seite, nicht den Kopf des Dokuments

05.12.2026 · Auftrag: Nachtlauf-Fund «Meilensteine 1775 > 1710» (Noahs «1a», über den Koordinator; Thread «Challenges sichtbarer und motivierender machen»)

- Der Wächter `tests/e2e/seitengroesse.spec.js` zählt nur noch die Elemente im `<body>` (die Seite selbst), nicht mehr das ganze Dokument (Grund: Vite legt im `<head>` für jeden nachgeladenen Baustein einen `<link>` an; das Vorladen nach `WARM_UP_MS` (12 s) fügt rund 200 hinzu, ein langsamer Lauf zählte sie, ein schneller nicht, und jeder neue Baustein in irgendeinem PR liess die Zahl wachsen, ohne dass die Seite grösser wurde; verworfen: Budget erhöhen, Sterne-Wege ausdünnen, weil die Seite gar nicht gewachsen war).
- Die 14 Budgets sind für den Seiteninhalt neu gemessen (plus 12 %, wie die Regel des Tests) und alle niedriger als vorher, keines höher. Der Wächter ist damit gegenüber der Seite strenger, nicht lockerer.
