# Skitouren: Weg zur Route

- 18.12.2026 20:28, Noah «Alle vier Pakete nacheinander». Paket 3 «Weg zur Route» (Funde A4, A5, B6, B7): Heimbahnhof am Ort der Frage, Hinweis auf die Anfahrt ohne Wohnort, die Ski-Vorschläge bleiben im Reiter «Skitouren», der Filter steht oben.
- Entscheid der Umsetzung: die Auswahl des Heimbahnhofs ist ein eigener Baustein (`src/lib/vorschlaege/HeimWahl.svelte`) und schreibt dieselbe Einstellung `vs.heimbahnhof` wie die Mountainbike-Seite; die Mountainbike-Seite bleibt unverändert und kann später auf denselben Baustein umgestellt werden. Die Standard-Anfahrt «Ganze Schweiz» und «Ab Zürich» bleibt, wird aber ohne Wohnort gesagt und mit «Wohnort setzen» gelöst (kein stilles Raten).
