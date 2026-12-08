# Wackler der Nacht 07./08.12.: Fenster zu, bevor es weitergeht; zwei Ausprobieren-Zeilen; Mail-Adresse im Planen-Test

Auftrag: Reparatur mit Vorrang (Volle Prüfung auf main a5646df, Handy Teil 5 von PR 2193, Fitbit-Thread). Kein Test wird gelockert, kein festes Warten, keine Frist verlängert.

## Was ist neu
- `tests/e2e/woche-ansicht.js` (Wochenplan-Tests `wochenplan-fokus:23`, `wochenplan-fixtage:129`, `wochenplan-sterne:75`): `closeMenu` und `closeKind` klicken «Fertig» und kehrten sofort zurück. Das Fenster schliesst sich aber erst einen Moment später ganz (aus dem Seitenbaum entfernt, und `backclose.js` gibt seinen Verlaufsschritt per `history.back()` ab). Drei Folgen: (1) `toggleKind` zählte `[data-kind-sheet]` einmal, sah das schon geschlossene, aber noch nicht entfernte Fenster, öffnete es nicht neu und klickte 90 Sekunden auf einen Knopf, der verschwand (fokus, «element was detached»). (2) Ein `page.goto` gleich nach `closeMenu` wurde vom nachkommenden Zurück-Schritt rückgängig gemacht: die Seite stand wieder auf Training, die Warnung der Wochenplan-Seite kam nie (fixtage; die Fehlerseite zeigte «Seiten von Training»). (3) Ein `page.reload()` wurde vom selben Schritt abgebrochen (sterne, `net::ERR_ABORTED`). Beide Helfer warten jetzt, bis das Fenster weg ist und `history.state.pgDialog` leer ist, wie `closeDialog` in `settle.js`.
- `tests/e2e/wetter-erlebt.spec.js:22`: Nach dem Tippen auf «Wie geplant» lud der Test neu, bevor die Antwort in der Datenbank stand (`persist()` schreibt einen Moment später); die Seite schlug dann wieder «Kälter» vor. Der Test wartet jetzt (`expect.poll`), bis die Antwort mit `weatherTouched` gespeichert ist.
- `src/lib/news/menue-blatt.js`: die zwei Zeilen zum Knopf «Menü» (`[data-menu-button]`) gibt es nur am Handy; am Computer leuchtete nichts (Ausprobieren Teil 2, Computer). Mit `where:` («Am Handy: …») und deutschem Text.
- `src/lib/news/warteliste-ohne-daten.js`: die Zeile «Touren zeigt die nächsten Touren als Karten» leuchtete `[data-pack-cards]`, das es seit «Touren: eine Liste statt Packen-Karten» (PR 2184) nicht mehr gibt (Ausprobieren Teil 28, Handy und Computer). Mit `where:` und deutschem Text.
- `tests/e2e/planen-drei-reiter.spec.js` (Fitbit-Thread, in voller Reihenfolge rot, allein grün): Die Adresse `#/me/mail` ist eine Seite unter dem Chip «Eingang»; seit «Menü klarer» (decisions/menue-namen-weg.md) weicht die Chipzeile dort der Pfadzeile, und zwar erst einen Moment nach dem Laden. Der Test prüfte den Chip und war nur grün, wenn die Prüfung vor diesem Moment lief (Handy, 1 von 20 Läufen rot unter Last, Seite zeigte «Woche › Notizen › Mail»). Er prüft für diese Adresse jetzt, was heute gilt: Reiter «Notizen» leuchtet, und die Pfadzeile führt zu «Notizen».

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Nur Tests und zwei Texte von Neuigkeiten geändert, die App nicht.
- Beweise: Wochenplan: im Original 1 von 25 Läufen rot (fixtage, Seite stand auf Training), mit der Änderung 40 von 40 grün (4 Prozesse gleichzeitig). Ausprobieren: die vier Teile (Handy und Computer) grün mit `NEWS_ONLY`. Planen: siehe oben.
- `trainingsplaene-form:25` und `alle-seiten plans/multi` sind kein Test-Wackler: echter App-Fehler (`hmm` nach PR 2204 ohne Import), Reparatur ist PR 2210. `nav.spec:117` und `navigation-schlank:41` am Computer: PR 2211. `v0490:128` (Handy, 320 px, `scrollWidth` 370 statt 320, im Wiederholungslauf grün) ließ sich in 20 Läufen nicht nachstellen und bleibt unter Beobachtung; `warumregeln:50` (90 Sekunden ohne Fehlermeldung, zweites Mal rot) ebenso.

## Entscheide (für decisions.md)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts von Hand: der nächste Volllauf zeigt die genannten Tests grün.
