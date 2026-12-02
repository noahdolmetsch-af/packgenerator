# Live-Check ruhiger

Noah 01.12.2026: «In den letzten 17 Stunden waren von 29 Live-Check-Läufen 9 rot … Jede rote Meldung kostet dich Aufmerksamkeit und bremst Merges. Vorschlag: der Wackel-Thread schaut sich den Live-Check zuerst an (ist er zu empfindlich?) und meldet nur noch, was zweimal hintereinander rot ist. Kein Test wird gelockert.»

- Befund: zwei Ursachen. (1) Seit PR 1951 («Zurück an dieselbe Stelle, Updates erst nach einer Pause», 01.12. 08:17 Zürich) ist `tests/e2e/live/update.spec.js:66` bei jedem Lauf rot: der Test erwartet das Update beim nächsten Start. Ein echter Fall, den der Neuladen-Thread repariert. (2) Einzelne Ausrutscher: GitHub Pages antwortet bei einer von rund 1700 Dateien mit 503 oder 404, die Installation des Service Workers scheitert ganz («no registration»), der Test wartet zweimal drei Minuten vergebens. Der nächste Lauf ist mit derselben App grün (am 30.11. 6 von 56 Läufen).
- Der Test (`tests/e2e/live/live.spec.js`) besucht die App nach einem solchen Fehler erneut, wie der nächste Start einer Person (höchstens drei Besuche), und verlangt weiter «aktiv» und den Start ohne Netz. Lokal mit einem 503 auf eine Datei nachgestellt: vorher rot wie im Lauf («no registration», 503), nachher grün in 15 s.
- `live.yml` öffnet die Meldung erst, wenn der Lauf davor auch rot war (Regel in `docs/regeln.md`, Block 7). Der Lauf bleibt rot, nichts wird versteckt.
- Ersetzt keine Regel.
