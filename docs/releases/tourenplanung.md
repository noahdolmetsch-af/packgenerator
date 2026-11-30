# Tourenplanung: die Tour in fünf Fragen

PR #1915 · 30.11.2026 · Auftrag: Noah «tour planen vereinfachen, ohne funktionen zu verlieren», Antwort «1a 2a 3a 4a 5a» auf Skizze und Vergleich; Thread «Packen nach Taschen am Bike ausbauen»

## Was ist neu
- **Route finden:** ein Fenster (`src/lib/routen/RouteFinden.svelte`) mit deinen Routen (aus deinen Touren, jede einmal), den ersten Vorschlägen der App und «Neu planen» (komoot, Ride with GPS, SchweizMobil, GPX-Datei oder Ride-with-GPS-Link). Jede Route nennt in einer Zeile, warum sie zu dir passt (Regeln von `whyOf` der Tourenvorschläge: Tempo, neu für dich, freie Zeit, Form, Anreise, Entfernung, bester Tag, Schwierigkeit, Schnee, Velo). «Als Tour planen» fragt Name, Tag und Velo und legt die Tour mit der Route an. Zu finden bei Touren («Route finden ›» neben «Rennen ›») und als erste Zeile in «Neue Tour» (Velotouren); «Ohne Route weiter» bleibt.
- **Fünf Fragen:** auf der Tour-Seite führt eine Reihe Chips zu Route, Zeit und Wetter, Packen, Essen und Licht, Bereit? (`CalmPack.svelte`). Die Karten stehen in dieser Reihenfolge: Route, dann Zeit und Wetter, Velo mit Taschen, Packliste, Gewicht und Notizen, «Reicht, was du dabeihast?», «Bereit zur Abfahrt?» am Ende. Am Handy steht alles in einer Spalte, am Computer die Route links mit dem Velo rechts, darunter Packliste und Bedingungen nebeneinander.
- **Reicht, was du dabeihast?:** Licht (gegen die Dunkelheit der Tour), Strom und Verpflegung in einer Karte, die Antwort zuerst («Ja, Licht und Strom reichen», «Knapp: …», «Reicht nicht: …»; Regel `src/lib/pack/reicht.js`). Sonne und Wind bleiben bei den Bedingungen.
- **Bester Tag:** die Karte `BesterTag.svelte` in «Zeit und Wetter» nennt den besten Tag der nächsten Woche mit Startzeit und setzt ihn mit «Als Starttag übernehmen» (Tag und Startzeit, mit Rückgängig). Das Wetter der Tour wird aus der Vorhersage gesetzt, sobald sie da ist und solange du es nicht von Hand gewählt hast (neues Feld `wxTouched`).

## Was fällt weg oder rutscht tiefer
- Die Packliste steht nicht mehr direkt nach dem Kopf, sondern hinter Route, Zeit und Wetter und dem Velo. «Bereit zur Abfahrt?» steht am Ende der Seite statt vor der Liste; der Stand steht als Zähler im Chip «Bereit?» oben.
- Die Chips «Aufgaben», «Strecke» und «Wetter» der alten Reihe stehen nur noch hinter «Alle n» (gleiche Sprungmarken); die Reihe zeigt die fünf Fragen.
- Der Hinweis zu Licht und Nachtbrille ist in die Karte «Reicht, was du dabeihast?» gezogen; Sonne und Wind stehen weiter bei den Bedingungen.

## Selbst entschieden
- Das Fenster «Route finden» hat keine eigene Funktion in `features.js` und keine eigene Seite: es gehört zu «Touren» und «Neue Tour»; dafür kein «Gut zu wissen»-Text. Die Zeile im App-Stand steht bei «Tour planen» und «Tourenübersicht».
- Die Vorschläge im Fenster sind die ersten acht der Standardliste der Tourenvorschläge (ohne deine gespeicherten Filter; «Alle Vorschläge mit Filtern ›» führt auf die Seite). Eigene Routen bekommen dieselben Gründe wie Vorschläge, ausser «Kondition» und «Technik» (die hat nur das offizielle Netz).
- «Neu planen» öffnet komoot, Ride with GPS und SchweizMobil in einem neuen Tab; die Route kommt als GPX-Datei oder Ride-with-GPS-Link zurück. Eine Route tauschen auf einer bestehenden Tour bleibt bei «GPX ersetzen» in der Strecken-Karte.
- «Pausen» (Rast suchen) stehen weiter bei den Strecken-Funktionen; sie sind noch nicht in der Karte «Reicht, was du dabeihast?» (Verpflegung ist dort eine Zeile, kein Urteil).
- Das Wetter wird nur gesetzt, wenn bisher keins gesetzt war und du es nie von Hand gewählt hast; «Ohne Wetter» von Hand gewählt bleibt. Die Zeile «Geändert: …» mit «Rückgängig» zeigt, was sich verschoben hat.
- Daten: ein neues Feld `wxTouched` an der Tour (nur ein Wahrheitswert), sonst nichts Neues gespeichert.
- Wächter: `tests/e2e/tourenplanung.spec.js` (Reihenfolge, Chips, Karte, Route finden); Einheiten `tests/reicht.test.js`, `tests/routenfinden.test.js`. Die Tests von 24.11.2026 («Packliste vor 1200 px», «Ready to go? vor der Liste») sind auf die neue Reihenfolge angepasst.

## Entscheide (eigene Datei `docs/decisions/tourenplanung.md`)
- 30.11.2026: die Tour in fünf Fragen, «Route finden», «Reicht, was du dabeihast?», «Bester Tag» (Noah «1a 2a 3a 4a 5a»)

## Stand im Plan (roadmap.md / vorhaben.md)
- Nichts geändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren öffnen, «Route finden ›»: «Meine Routen» und «Vorschläge der App» wählen, die Zeile «Warum das passt» lesen, «Als Tour planen» tippen.
2. «Neue Tour» (Velotour): oben «Mit einer Route beginnen?»; unten weitermachen geht wie bisher.
3. Eine geplante Tour öffnen: die fünf Chips oben, die Reihenfolge der Karten, «Reicht, was du dabeihast?» mit Antwort, «Bester Tag» mit «Als Starttag übernehmen» (und Rückgängig), «Bereit zur Abfahrt?» ganz unten.
