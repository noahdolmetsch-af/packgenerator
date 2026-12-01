# Zwei Testgruppen folgen den Kernfragen der «Frage des Moments» (Fragen aus Daten, Abendprüfung)

PR #PRNR · 01.12.2026 · Auftrag: Meldung des Bündlers (main rot in der Phone-Prüfung seit Mitternacht Zürich)

## Was ist neu
- Nichts Sichtbares geändert, nur Tests: `tests/e2e/fragen-aus-daten.spec.js`, `tests/e2e/tages-check-seiten.spec.js`, Hilfsdatei `tests/e2e/runde-fixture.js`.
- Ursache war keine Tageszeit, sondern die «Frage des Moments» (PR 1939, 30.11.2026). Zwei Änderungen daraus trafen alte Tests:
  - Im Fenster der Runde stehen jetzt zuerst die Kernfragen (Schlaf und Akku am Morgen, Stimmung und Zufriedenheit am Abend, `coreFirst` in `src/lib/abfragen/kern.js`). Die Tests von «Fragen aus deinen Daten» erwarteten die Datenfrage auf dem ersten Bildschirm und suchten sie nicht weiter. Alle 14 Tests der Datei waren rot (am Handy).
  - Die Frage «Achtsamer Moment» ist seit 1939 beim Start aus (`ROTATING`). Der Test «T2 evening review page» erwartet ihre Selbst-Erkennung aus der Meditation; die Frage stand nie mehr in der Abendrunde.
- Behebung: Die Tests gehen mit `toQuestion` (neu: `toSelector` für Fragen mit wechselndem Namen wie `own-…`) mit «Weiter» zu der Frage, die sie prüfen, statt auf den ersten Bildschirm zu hoffen. Der Abend-Test schaltet «Achtsamer Moment» ein, weil es ihm um deren Selbst-Erkennung geht. Kein Warten, keine gelockerte Prüfung.
- Geprüft am Handy gegen den Bau von main (2bb35b5d): `fragen-aus-daten` 31 von 31, `tages-check-seiten` alle grün.
- Nicht in diesem Pull Request: `shortcuts.spec.js:102` («Weiter zu Packen» erwartet, «Weiter mit Losfahren» da). Das ist keine Test-, sondern eine App-Frage aus PR 1937 («Ein Als Nächstes pro Tour»): Eine Tour mit Start heute steht dort vor dem Packen schon auf «Unterwegs». Das geht an den Besitzer von 1937.
- `docs/wackelliste.md`: zwei neue Zeilen, Stand «stabil».

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Die Tests folgen der neuen Reihenfolge (Kernfragen zuerst) statt sie abzuschalten: das ist die Absicht von Noahs «1-5a» (4a) vom 30.11.2026.
- Kein Neuigkeiten-Eintrag und keine Entscheidungsdatei: keine neue Regel.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.
