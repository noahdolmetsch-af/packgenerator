# Wackler bei PR 2784: «Alle Aktivitäten» zählte zu früh, «Hören» wechselte die Adresse zu früh

PR #2834 · 01.01.2027 · Auftrag: Bündler (bei PR 2784 rot im Handy-Teil 1: `alle-aktivitaeten.spec.js:107` und `hoeren-schlaf.spec.js:99`, je zweimal; beide Dateien gehören nicht zu PR 2784)

## Was ist neu
Nichts Sichtbares in der App, nur zwei Tests werden stabil. Kein Jahreswechsel, beide Tests rechnen mit keinem Datum.

- **`alle-aktivitaeten.spec.js` («die Suche findet auch Ruhiges, ohne den Chip»):** Der Test zählte die Zeilen sofort nach dem Öffnen. Ist die Liste noch nicht gezeichnet, ist `total` 0, und die letzte Zeile wartete darauf, dass nach dem Leeren der Suche 0 Zeilen da sind, obwohl 9 da waren (Meldung «Expected: 0, Received: 9», ganz genau so im roten Lauf). Der erste Test der Datei wartet schon auf die erste sichtbare Zeile; der zweite jetzt auch, und er prüft wie jener `total >= 8`.
- **`hoeren-schlaf.spec.js` («Lesezeichen im Player …»):** Nach dem Schließen des Buchfensters (`.vd-x`) gibt das Fenster seinen Verlaufseintrag erst eine Aufgabe später zurück (`history.back()`). Der Test rief direkt danach `page.goto('#/hoeren?tab=favoriten')` auf; dieser Test baut seine Seite selbst (`browser.newContext`), also fehlt ihm das Warten aus dem Uhr-Baustein (`clock.js`). Wird der Adresswechsel vom Zurück-Schritt rückgängig gemacht, ist die Lesezeichen-Gruppe «nicht gefunden» (Meldung im roten Lauf: Zählung 1 ging durch, dann «element(s) not found»). Der Test wartet jetzt, bis das Fenster weg ist und `history.state.pgDialog` leer ist.

## Was fällt weg oder rutscht tiefer
- Nichts; keine Erwartung gelockert, nur das Warten auf den Endzustand eingebaut.

## Selbst entschieden
- Lokal nicht nachstellbar: 32 Läufe auf dem neuesten main (alte und neue Fassung je 8 × Handy, Bremse 4) alle grün. Die Ursachen stehen durch die Fehlermeldungen und den Quelltext fest (gleiches Muster wie `uebergaenge.spec.js` `go()` und `closeMenu`), ein Fehlschlag des Tests vor der Reparatur war nicht auslösbar.
- Nicht angefasst: die App (beide Fälle sind Testfehler).

## Entscheide (für decisions.md)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts von Hand. Wackelliste: Zeilen `alle-aktivitaeten.spec.js` (Suche Ruhiges) und `hoeren-schlaf.spec.js` (Lesezeichen im Player) mit Ursache und PR-Nummer, Stand «beobachten».
