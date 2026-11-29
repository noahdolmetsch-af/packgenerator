# Neue Gemeinden: eine Runde für dich

PR (Nummer folgt) · Auftrag: Noah «1a 2b 3a 4a 5a» (27.11.2026, Thread «Touren vorschlagen, die neue Gemeinden abhaken»). Paket 3 von 4. Baut auf Paket 2 (Seite «Neue Gemeinden») auf.

## Was ist neu
- Auf Touren › Träume › Neue Gemeinden steht über der Liste die Karte «Eine Runde für dich» (`src/lib/neuland/GemeindeRunde.svelte`). «Runde planen» wählt offene Gemeinden rund um dein Zuhause, die auf die Strecke passen, und fragt den freien Velo-Router (BRouter) **einmal pro Tipp** nach dem echten Weg. Gezählt wird, was auf der vom Router gelieferten Linie wirklich neu ist (`freshOnLine`), nicht der Plan: in einer Messung mit einem echten Backup wurden aus 18 geplanten 23 neue Gemeinden.
- Das Ergebnis zeigt «+n neue Gemeinden», Kilometer, Höhenmeter, Zeit, Sportart, die Namen der neuen Gemeinden und «Ab Zuhause und zurück, durch n Gemeinden». Dazu «Als Tour planen» (wie bei der Neuland-Runde), «GPX für den Garmin» und «Andere Runde» (der nächstbeste Plan, mit weniger als der Hälfte gleicher Gemeinden).
- Neue Auswahl «Sport»: Mountainbike, Gravel, Rennvelo. Sie bestimmt das Router-Profil (`mtb`, `gravel`, `fastbike`) und die Länge: halber Tag 3 Stunden, ganzer Tag 6 Stunden Fahrzeit mit einem durchschnittlichen Tempo samt Anstiegen von 10 (Mountainbike), 14 (Gravel) und 20 km/h (Rennvelo), also etwa 30 / 42 / 60 km für einen halben und 60 / 84 / 120 km für einen ganzen Tag. Bei Mountainbike bleibt die Liste der Touren darunter, bei Gravel und Rennvelo steht nur die Runde (die Liste enthält nur Mountainbike-Touren).
- Rechnen: `src/lib/neuland/jagd-runde.js` (`planRounds`, `viasOf`, `planGemeindeRunde`), Tests `tests/jagd-runde.test.js` und der zweite Test in `tests/e2e/neue-gemeinden.spec.js` (Router nachgebaut, kein echtes Netz).

## Was fällt weg oder rutscht tiefer
- Nichts fällt weg. Die Liste der Touren rutscht unter die Runden-Karte und bekommt die Zwischenzeile «Touren aus unserer Liste».

## Selbst entschieden
- Rennvelo und Gravel sind zwei Knöpfe statt einem («Rennvelo/Gravel»), weil der Router für beide ein anderes Profil braucht (`fastbike` mag Asphalt, `gravel` Feldwege).
- «Wochenende» hat keine frei geplante Runde: dafür bräuchte es zwei Tage und eine Übernachtung. Dort steht ein Hinweis, die Liste zeigt weiter Touren aus mehreren Etappen. «Egal» plant einen ganzen Tag.
- Ohne gesetzten Wohnort startet die Runde am Zürcher Hauptbahnhof und sagt das dazu (wie die Anreise-Schätzung).
- Der Router wird nur auf den Tipp gefragt, nie im Hintergrund; bei Fehlern erscheinen die bekannten Router-Meldungen mit «Nochmals».
- Keine Karte in der Runden-Karte: der Weg ist nach «Als Tour planen» im Tour-Fenster zu sehen.

## Entscheide (eigene Datei `docs/decisions/gemeinden-abhaken.md`)
- 27.11.2026: Noah «1a 2b 3a 4a 5a» (siehe Datei).

## Stand im Plan
Dient «Klarheit» und «Auffindbarkeit» und dem Leitfaden (Aus Touren lernen, Neuland weiterziehen). Kein Plan geändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren › Träume › Neue Gemeinden öffnen, «Runde planen» antippen: eine Runde mit «+n neue Gemeinden» erscheint.
2. «Andere Runde» antippen: eine andere Runde erscheint.
3. «Rennvelo» wählen: die Liste verschwindet, die Runde bleibt. «Wochenende» wählen: ein Hinweis ohne Knopf.
4. «Als Tour planen»: die Packliste der neuen Tour öffnet sich, die Tour trägt die Strecke.
