# Der Wochenplan lernt mit

PR (Nummer folgt beim Öffnen) · 30.12.2026 · Auftrag: Noah «alle Ideen 1-9» (29.12.2026) und «1c 2c 3b 4a 5b» (30.12.2026), Thread «Erholung nach Touren in den Wochenplan bringen» (Paket C, Idee 7)

## Was ist neu
- «Woche planen» schlägt an einem freien Tag eine **härtere** oder eine **leichte Einheit** vor (`src/lib/erholung/tage.js`). Quellen (Noah 4a): die Antwort des Tages, «Meine ideale Woche» (der lange Tag), das Wetter und die Erholungszeit nach langen Fahrten. Jeder Vorschlag nennt seinen Grund.
- Die App plant nichts von selbst (Noah 3b): ein Tipp auf das Häkchen öffnet das Fenster (`PlanSheet`), dort bestätigst oder änderst du Tag, Zeit und Minuten; × lässt den Vorschlag nur für diesen Besuch weg.
- Gelernt wird nur eines (Noah 5b): «Passt nicht zu dir?» im Fenster → «Nie mehr eine härtere/leichte Einheit am Freitag vorschlagen» (mit Rückgängig). Gespeichert ist nur Wochentag und Art (Einstellung `training.tagesart`, im Backup). Unter den Tagen listet die geschlossene Zeile «Nicht mehr vorgeschlagen» sie auf, «Wieder vorschlagen» nimmt eine zurück.
- Rechenkerne (noch ohne eigene Anzeige): `src/lib/erholung/zeit.js` (Erholungszeit nach langen Tagen, immer mit Streuung geprüft), `gefuehl.js` (gefühlte Erholung aus «Wi gaht's», Noah 2c), `eingang.js` (bringt die Quellen zusammen). Die Anzeige der Erholungszeit (Wochenplan-Zeile, Tourseite, «Danach») folgt im nächsten PR.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Selbsterklärend, nicht überladen, nichts schlechter: die Vorschläge stehen nur an freien Tagen im vorhandenen Bild von «Woche planen», als eine gestrichelte Zeile pro Tag, nicht über dem Inhalt; höchstens zwei harte Einheiten pro Woche; die Liste «Nicht mehr vorgeschlagen» ist geschlossen. Wer nichts davon will, sieht keinen Unterschied ausser den Zeilen.
- «Härtere Einheit» heisst eine Einheit der Stufe H (`loadOf`) oder von mindestens 150 Minuten; so schlägt die App keinen harten Tag neben einen schon harten.
- Kein eigener Eintrag in `features.js`: es ist Teil von «Woche planen» (`f.weekplan`), dessen Handbuch bekommt einen vierten Schritt. Kein «Gut zu wissen» und kein Leerzustand nötig (die Zeilen sind nur da, wenn es einen Vorschlag gibt); «Als Nächstes» ist das Fenster selbst.
- Bei Noahs Daten hat sich keine messbare Erholungszeit gezeigt; darum steht Erholung nur als Grund, wenn der Befund echt ist (mehr als 2 Standardfehler, mindestens 8 Tage).

## Entscheide (eigene Datei `docs/decisions/woche-planen-lernt.md`)
- 30.12.2026: Noah «1c 2c 3b 4a 5b» (Ort, ehrliche Zeile plus Gefühl, Vorschlag mit Bestätigung, Quellen, Lernen nur «Nie mehr»)

## Stand im Plan (roadmap.md / vorhaben.md)
- Idee 7 «Der Wochenplan lernt mit»: gebaut; Idee 6 Anzeige der Erholungszeit folgt im zweiten PR

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Woche › Woche planen: an einem freien Tag steht eine gestrichelte Zeile «Härtere Einheit» oder «Leichte Einheit» mit Grund.
2. Häkchen tippen, Fenster zeigt den Grund; «Passt nicht zu dir?» → «Nie mehr …» → Rückgängig.
3. «Nicht mehr vorgeschlagen» öffnen → «Wieder vorschlagen».
