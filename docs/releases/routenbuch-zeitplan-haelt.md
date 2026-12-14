# Zeitplan: zwei schnelle Änderungen bleiben

Reparatur zu PR 2387 (Zeitplan im Routenbuch), Thread «Routenbuch für das Hope1000 erstellen». Beim Live-Test fiel auf: ändert man zwei Zahlen kurz nacheinander, ging die erste verloren.

## Was ist neu
- `setPlan` (`src/lib/routenbuch/bookstore.js`) liest die Einstellungen frisch vom Gerät und schreibt in einer Transaktion nur das geänderte Feld dazu; vorher kam der Stand aus der Anzeige, die der Datenbank um Millisekunden hinterherhinkt.
- Test: `tests/e2e/routenbuch-buch.spec.js` prüft nach Neuladen beide Zahlen (km/h flach und Höhenmeter pro Stunde).

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Keine Neuigkeit und keine Bilder: nichts Sichtbares ändert sich, es ist nur eine Reparatur der Speicherung.
- Keine neuen Daten: gleicher Eintrag `meta` › `routenbuch-plan:<id>`, nur auf dem Gerät.

## Stand im Plan (roadmap.md / vorhaben.md)
- Nichts geändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Reiter «Zeitplan»: «km/h flach» ändern und gleich danach die Höhenmeter pro Stunde, Seite neu laden: beide Zahlen stehen noch da.
