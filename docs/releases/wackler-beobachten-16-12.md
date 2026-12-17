# Sieben Beobachtungen der Wackelliste stabil gemacht

PR 2433 · Auftrag: Noah «1a» vom 16.12. (offene Beobachtungen der Wackelliste bis Mittwoch 17.12. 18:00 stabil machen, ohne Tests zu lockern; Reparatur, keine neue Funktion). Kein Test wird gelockert, kein festes Warten, keine Frist verlängert.

## Was ist neu
- `tests/e2e/rundgang-staerken.spec.js:15` («five stations …», CI 14.12., PR 2388): Auf der Station «Challenges» steht die Karte zuerst in der Mitte («middle») und springt nach unten, sobald der beleuchtete Teil gemessen ist (`TourHost.svelte`, `cardSpot`). Der Test wartete nur auf die Seite, nicht auf die beleuchtete Karte, und tippte «Weiter» bei Pech genau im Sprung daneben (in 6 von 21 lokalen Läufen stand die Karte beim Klick noch «in der Mitte»; als Rot nicht nachstellbar, auch mit gebremster CPU 30 von 30 grün). Der Test wartet jetzt wie bei den Stationen 2 und 3 auf `.lit` und darauf, dass die Karte nicht mehr «middle» ist. Nachher 60 von 60 grün (Handy und Computer).
- `src/pages/Regeln.svelte` («So entscheidet die App», `warumregeln.spec.js:50`, zweimal rot in CI, 90 s): Die Seite merkte sich das Aufklappen einer Gruppe erst im «toggle»-Ereignis; kommt es nach dem Tippen in die Suche, wird es übersprungen (`if (!q.trim())`), und beim Leeren der Suche klappt die Gruppe wieder zu, der Schalter der Regel ist unsichtbar. Nachgestellt (Klick, Suche tippen, kurz warten, Suche leeren: vorher 4 von 4 zugeklappt, nachher 4 von 4 offen). Der erste Ansatz (Wahl beim Tippen merken, den Standardschritt des Browsers lassen) reichte am Handy nicht: dort klappt der Browser die Gruppe durch das neu gezeichnete `open` sofort wieder zu (3 von 3 rot). Jetzt führt die Zeile «summary» das Aufklappen ganz über den Zustand (`preventDefault`, Zustand umschalten); während einer Suche (alle Gruppen offen) bleibt es beim Standardschritt. Kein sichtbarer Unterschied; wer langsam tippt, merkt nichts, auf langsamen Geräten geht keine Wahl mehr verloren.
- `src/lib/kisuche/SearchFree.svelte` («Mit den Einträgen kopieren», `kisuche.spec.js:80`, lokal 2 von 142 rot): Der Kopieren-Knopf war schon aktiv, bevor die Einträge der App geladen waren; dann wurde ein leerer Text kopiert und trotzdem «Kopiert» gemeldet (`copied[0]` leer). Der Knopf ist jetzt erst aktiv, wenn die Einträge da sind (wie der Chrome-KI-Knopf), und `copy` kopiert nie einen leeren Text. Der Test wartet damit von selbst (Playwright wartet auf einen aktiven Knopf).
- `src/lib/ui/MoreActions.svelte` (`sn6plus.spec.js:129`, Computer, lokal 2 von 24 rot): Escape schloss das Menü «…» nur, wenn der Fokus in der Liste stand; stand er auf dem Knopf «…» (nach dem Öffnen mit der Maus), passierte nichts. Jetzt schliesst Escape das offene Menü überall (Fenster-Ereignis, nur wenn das Menü offen ist, kein Blatt-Modus, Ereignis nicht schon behandelt). Nachher 36 von 36 grün; alle 22 Specs, die das Menü «…» nutzen, auf Handy und Computer: 178 grün, 0 rot.
- `src/lib/quick/FavSide.svelte` (`material-ansichten.spec.js:98`, Computer, im Stress-Lauf 3 von 3 rot): Die Kennung `fs-h` kam doppelt vor, einmal als Titel der Seitenleiste «Favoriten», einmal als Titel des Fensters «Sortieren und filtern» (`aria-labelledby="fs-h"`). Das Fenster hiess deshalb für Bildschirmleser «Favoriten 13», sobald die Seitenleiste Favoriten zeigte. Die Seitenleiste hat jetzt die eigene Kennung `side-favs-h`. Nachher 12 von 12 grün.
- `tests/e2e/routenblock.spec.js` («Neue Tour: the route block stands …», Handy, einmal rot im Stress-Lauf): Der Test las die Lage von Sportart, Routenblock und Absicht in zwei getrennten Abfragen, dazwischen scrollte das Fenster («Erwartet < -3046, erhalten -2558»). Jetzt liest ein einziges `evaluate` alle drei Lagen auf einmal, und `expect.poll` wartet auf die Reihenfolge. Nachher 30 von 30 grün.
- `tests/e2e/heimat.spec.js` («every function is visible on its home page», Handy, einmal rot: «Stopps in der Nähe» auf Heute nicht gefunden): Heute zeichnet seine unteren Blöcke über Ladeaufrufe (`HeuteStopps.svelte`); auf einem langsamen Läufer kam der Knopf nach dem festen Warten von 1,5 s. Das feste Warten ist durch `expect.poll` ersetzt (wiederholt den Blick, bis alles da ist, höchstens 6 s); was dann fehlt, geht wie vorher zu den Fenstern weiter. Nachher 12 von 12 grün.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Beweis auf dem Endstand (Bau von main 559dfc38c plus diese Änderungen, 6 Prozesse): warumregeln, kisuche und rundgang-staerken zusammen Handy 100 von 100 und Computer 80 von 80 grün (je 8 Wiederholungen).
- Die vier App-Änderungen sind klein und ohne sichtbare Änderung für Menschen (Knopf für Millisekunden gedimmt, Wahl wird beim Tippen statt im Ereignis gemerkt, Escape schliesst auch bei Fokus auf «…», Kennung umbenannt); deshalb keine Bilder.
- Stress-Lauf: 33 ältere «beobachten»-Dateien, Handy und Computer, je 3 Wiederholungen, 6 Prozesse, 736 von 738 Läufen ausgewertet (die letzten zwei von wunschanfrage.spec.js wurden abgebrochen). Treffer waren genau die drei oben (routenblock, heimat, material-ansichten); alles andere war grün.
- `geschafft.spec.js:205` und `sackgassen-waechter`: in main sind beide Reparaturen schon drin (Test wartet auf die Karte, Platzhalter hat jetzt die echte Höhe; Wächter wartet auf stillstehende Höhe, Ski-Seiten haben «Weiter zu»); es fehlt nur die Zählung «3× grün» in der CI.

## Entscheide (für decisions.md)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts von Hand: die nächsten vollen Läufe zeigen `rundgang-staerken.spec.js:15`, `warumregeln.spec.js:50`, `kisuche.spec.js:80`, `sn6plus.spec.js:129`, `material-ansichten.spec.js:98`, `routenblock.spec.js` und `heimat.spec.js:26` grün.
