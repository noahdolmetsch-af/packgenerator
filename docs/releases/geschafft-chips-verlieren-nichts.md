# Geschafft: zwei schnelle Chips behalten beide Änderungen

PR #0000 · 29.11.2026 · Auftrag: Meldung des Auf-Kurs-Threads über den Koordinator, Geschafft-Test «Gefühl zurücknehmen» rot

## Was ist neu
- Nichts Sichtbares geändert, nur ein Fehler im Hintergrund behoben: Tippt man auf der Seite «Geschafft» kurz hintereinander zwei Chips (zum Beispiel das Gefühl «Gut» zurücknehmen und gleich eine neue Dauer wählen), blieb manchmal nur die zweite Änderung stehen und die erste kam zurück.
- **Ursache:** Jeder Chip schrieb die ganze Zeile aus der Kopie, die die Seite zuletzt gezeichnet hatte (`db.flowLog.put(withFeel(entry, f))`). War die Kopie noch alt, überschrieb der zweite Chip die erste Änderung (im Test blieb «good» stehen, «Received: good»). Auf dem Handy mit wenig Speicher kann das von Hand passieren; im Test war es je nach Last mal da, mal nicht. Der Test war nicht falsch.
- **Fix:** `changeEntry` in `src/lib/flowdb.js` liest die Zeile und schreibt sie in einer Transaktion, also immer auf dem Stand der Datenbank. Dauer-Chips, eigene Minuten und Gefühl auf «Geschafft» benutzen es.
- **Test:** `tests/feel.test.js` ruft zwei Änderungen gleichzeitig auf (Gefühl zurücknehmen, Dauer 60) und prüft beide Reihenfolgen; der Geschafft-Test bleibt unverändert und prüft die ganze Kette. Nichts gelockert.

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- App-Fix statt längerem Warten im Test, weil die Änderung wirklich verloren ging.
- Kein Neuigkeiten-Eintrag: für den Nutzer ändert sich nichts Sichtbares (wie bei PR 1871).
- Der Block-Knopf (`chooseBlock`) liest `entry.min` weiter aus der Seite, um «zurücknehmen» zu erkennen; geschrieben wird aber über `changeEntry`. Nicht weiter angefasst.

## Entscheide
- keine.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Einen Haken setzen, auf «Geschafft» eine Dauer und ein Gefühl wählen, dann das Gefühl wieder antippen und sofort eine andere Dauer: Gefühl ist weg, die neue Dauer steht.
