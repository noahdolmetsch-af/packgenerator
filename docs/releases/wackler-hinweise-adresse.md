# Wackel-Test: Hinweise zählt die Quellen erst, wenn die Liste da ist

Auftrag: Noah 05.12.2026 «1a 2a 3a» (Nachtlauf wieder grün machen, Thread «Wackel-Tests zuverlässig machen»); vom Bündler gemeldet (PR 2085, Handy, Teil 2, «0 gegen 2», blockiert den PR). Nichts Sichtbares geändert, nur Test.

## Was ist neu
- `tests/e2e/hinweise-adresse.spec.js` «Hinweise: ein Wort oder eine Adresse mit Leerzeichen ist keine Quelle»: Der Test zählte `[data-feed]` gleich nach dem Öffnen der Seite. Die Liste der Quellen kommt aus der Datenbank (`liveQuery` in `Hinweise.svelte`) einen Moment nach der Seite; bis dahin stehen 0 Zeilen da, später 2, und der Vergleich «bleibt gleich» schlug fehl. Der Test wartet jetzt, bis die erste Quelle sichtbar ist, und zählt erst dann. Nachher 20 von 20 grün (Handy und Computer, 6 parallele Läufer).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Keine Frist verändert, nichts gelockert, kein neues `waitForTimeout`.
- Die anderen drei Funde vom Bündler (`heute-menue-material-pflege:109`, `hilfe-waechter:63`, `hoehe-ski:39`) kommen auf die Beobachtungsliste: `hilfe-waechter:63` war der Vorrat-Absatz (PR 2073, behoben); die beiden anderen waren je einmal rot ohne Nachstellung.

## Entscheide (für decisions.md)
- keine

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts Sichtbares geändert, nur Test.
