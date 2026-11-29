# Test Heimat: Notiz-Fenster per kaltem Start der Adresse öffnen

PR #1874 · 29.11.2026 · Auftrag: Meldung des Bündlers, heimat f.richtext «Formatieren» war im Lauf von PR 1868 zweimal rot («its window did not open»)

## Was ist neu
- Nichts Sichtbares geändert, nur Test für `heimat.spec.js` («every function is visible on its home page», Seiten mit `?open=`).
- **Ursache:** Der Test rief die Adresse mit `?open=` auf und lud danach neu («die Seite liest es beim Start»). Die Seite Notizen nimmt `?open=` aber gleich beim Start aus der Adresse (siehe PR 1832). Hatte sie bis zum Neuladen schon gezeichnet, las der Neustart eine Adresse ohne `?open=`, und das Notiz-Fenster ging nie auf. Das war auch die zweite Art des Rots in `notiz-offen-neu-zeichnen.spec.js` (PR 1871). Ob das Neuladen oder das Zeichnen schneller war, hing von der Last des Rechners ab, darum nur manchmal rot.
- **Fix:** Bei Adressen mit `?open=` startet der Test kalt: zuerst `about:blank`, dann die Adresse (ein neues Dokument, kein Neuladen). Nichts gelockert; die Meldung «its window did not open» bleibt.
- Lokal: Handy 3 von 3 grün.

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Reiner Testfix, keine App-Änderung: die App verhält sich richtig (die Adresse wird beim Start bereinigt, damit Neuladen und «Zurück» sich nicht ändern).

## Entscheide
- keine.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Nichts zu prüfen: Nichts Sichtbares geändert, nur Test.
