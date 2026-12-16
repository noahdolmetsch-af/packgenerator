# Drei Beobachtungen der Wackelliste stabil gemacht: Rundgang der Stärken, «So entscheidet die App», «Mit den Einträgen kopieren»

PR 2433 · Auftrag: Noah «1a» vom 16.12. (offene Beobachtungen der Wackelliste bis Mittwoch 17.12. 18:00 stabil machen, ohne Tests zu lockern; Reparatur, keine neue Funktion). Kein Test wird gelockert, kein festes Warten, keine Frist verlängert.

## Was ist neu
- `tests/e2e/rundgang-staerken.spec.js:15` («five stations …», CI 14.12., PR 2388): Auf der Station «Challenges» steht die Karte zuerst in der Mitte («middle») und springt nach unten, sobald der beleuchtete Teil gemessen ist (`TourHost.svelte`, `cardSpot`). Der Test wartete nur auf die Seite, nicht auf die beleuchtete Karte, und tippte «Weiter» bei Pech genau im Sprung daneben (in 6 von 21 lokalen Läufen stand die Karte beim Klick noch «in der Mitte»; als Rot nicht nachstellbar, auch mit gebremster CPU 30 von 30 grün). Der Test wartet jetzt wie bei den Stationen 2 und 3 auf `.lit` und darauf, dass die Karte nicht mehr «middle» ist. Nachher 60 von 60 grün (Handy und Computer).
- `src/pages/Regeln.svelte` («So entscheidet die App», `warumregeln.spec.js:50`, zweimal rot in CI, 90 s): Die Seite merkte sich das Aufklappen einer Gruppe erst im «toggle»-Ereignis; kommt es nach dem Tippen in die Suche, wird es übersprungen (`if (!q.trim())`), und beim Leeren der Suche klappt die Gruppe wieder zu, der Schalter der Regel ist unsichtbar. Nachgestellt (Klick, Suche tippen, kurz warten, Suche leeren: vorher 4 von 4 zugeklappt, nachher 4 von 4 offen). Der erste Ansatz (Wahl beim Tippen merken, den Standardschritt des Browsers lassen) reichte am Handy nicht: dort klappt der Browser die Gruppe durch das neu gezeichnete `open` sofort wieder zu (3 von 3 rot). Jetzt führt die Zeile «summary» das Aufklappen ganz über den Zustand (`preventDefault`, Zustand umschalten); während einer Suche (alle Gruppen offen) bleibt es beim Standardschritt. Kein sichtbarer Unterschied; wer langsam tippt, merkt nichts, auf langsamen Geräten geht keine Wahl mehr verloren.
- `src/lib/kisuche/SearchFree.svelte` («Mit den Einträgen kopieren», `kisuche.spec.js:80`, lokal 2 von 142 rot): Der Kopieren-Knopf war schon aktiv, bevor die Einträge der App geladen waren; dann wurde ein leerer Text kopiert und trotzdem «Kopiert» gemeldet (`copied[0]` leer). Der Knopf ist jetzt erst aktiv, wenn die Einträge da sind (wie der Chrome-KI-Knopf), und `copy` kopiert nie einen leeren Text. Der Test wartet damit von selbst (Playwright wartet auf einen aktiven Knopf).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Beweis auf dem Endstand (Bau von main 559dfc38c plus diese Änderungen, 6 Prozesse): warumregeln, kisuche und rundgang-staerken zusammen Handy 100 von 100 und Computer 80 von 80 grün (je 8 Wiederholungen).
- Die beiden App-Änderungen sind klein und ohne sichtbare Änderung für Menschen (Knopf für Millisekunden gedimmt, Wahl wird beim Tippen statt im Ereignis gemerkt); deshalb keine Bilder.
- `geschafft.spec.js:205` und `sackgassen-waechter`: in main sind beide Reparaturen schon drin (Test wartet auf die Karte, Platzhalter hat jetzt die echte Höhe; Wächter wartet auf stillstehende Höhe, Ski-Seiten haben «Weiter zu»); es fehlt nur die Zählung «3× grün» in der CI.

## Entscheide (für decisions.md)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts von Hand: die nächsten vollen Läufe zeigen `rundgang-staerken.spec.js:15`, `warumregeln.spec.js:50` und `kisuche.spec.js:80` grün.
