# Live-Check ruhiger: ein Ausrutscher von GitHub Pages ist keine Meldung (plus Live-Griff: Antippen wirkt im Klick)

PR #1977 · 01.12.2026 · Auftrag: Noah 01.12.2026 («jede rote Meldung kostet Aufmerksamkeit …»)

## Was ist neu
- Nichts Sichtbares geändert, nur Prüfung. `tests/e2e/live/live.spec.js`: Scheitert die Installation des Service Workers, weil GitHub Pages bei einer Datei mit 503 oder 404 antwortet, besucht der Test die App noch einmal (wie der nächste Start einer Person, höchstens drei Besuche). Er verlangt weiter, dass der Service Worker aktiv wird und die App ohne Netz startet; nichts ist gelockert.
- `.github/workflows/live.yml`: Die Meldung (Issue und Mail) kommt erst, wenn auch der Lauf davor rot war. Ein einzelnes Rot steht nur im Lauf selbst und in seiner Zusammenfassung («Einmal rot …»). Der Lauf bleibt rot.
- Neuer Test `tests/live-check-ruhe.test.js` (Regel im Workflow, Wiederholung im Test, nichts gelockert).
- Lokal nachgestellt mit einem Server, der die erste Anfrage für eine Datei mit 503 beantwortet: alte Logik rot wie im Lauf («no registration», `503 assets/Reise-….js`), neue Logik grün in 15 s.
- Dazu ein echter Fehler auf main, der diesen PR (und jeden mit Teil 2 der Handy-Prüfung) rot machte: `src/pages/Live.svelte`, Griff des unteren Feldes (`data-live-sheet-toggle`). Das Feld wuchs schon beim Loslassen (`pointerup`), seit «Bewegung: Aus» (PR 1960) sofort; der Klick danach traf den Knopf «In der Nähe», der unter den Finger gerutscht war, und das Fenster «In der Nähe» stand offen über den Knöpfen (gruppe.spec:102 und livelaps:63, lokal auf main 3 von 9 rot, mit dem Fix 8 von 8 grün). Jetzt ändert ein Antippen das Feld erst im Klick, nur das Ziehen endet beim Loslassen. Folge: auch die Tastatur kann den Griff bedienen, was vorher nicht ging.
- Dazu ein Test-Fix für `tests/e2e/sets.spec.js:190` (Fenster «Neue Reise»): der Test las die Seitenbreite gleich nach dem Grössenwechsel auf 320 px, bevor die Seite sich neu eingerichtet hatte (54 px «zu breit», weil das Fenster noch 390 px breit stand); auf PR 1982 zweimal rot, lokal auf main 3 von 6 rot, mit dem Fix 9 von 9 grün. Er wartet jetzt mit `expect.poll`, bis die Breite sich beruhigt hat; ein echter Überlauf bleibt bestehen und scheitert weiter nach der Frist.
- Offen und nicht Teil dieses PR: `update.spec.js:66` ist seit PR 1951 (Updates erst nach einer Pause) bei jedem Lauf rot; das repariert der Neuladen-Thread.

## Was fällt weg oder rutscht tiefer
- Eine einzelne rote Live-Check-Meldung per Mail fällt weg (der Lauf bleibt rot). Ab dem zweiten roten Lauf hintereinander kommt sie wie bisher.

## Selbst entschieden
- Der Test lässt die Wartezeit (3 Minuten) und den einen Wiederholungsversuch unverändert; geändert ist nur, dass ein gescheiterter Start nicht mehr drei Minuten angestarrt wird.
- Regel in `docs/regeln.md` Block 7 und Entscheidungsdatei `docs/decisions/live-check-ruhiger.md`.
- Der Live-Griff-Fix reist auf Wunsch des Bündlers in diesem PR mit, weil sonst jeder PR mit Teil 2 rot bleibt. Kein Neuigkeiten-Eintrag: sichtbar ändert sich nur, dass die Tastatur den Griff nun bedient.
- «Schwerer» PR (Datei im Ordner `.github/`): vor dem Merge das Label `voll`.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.
