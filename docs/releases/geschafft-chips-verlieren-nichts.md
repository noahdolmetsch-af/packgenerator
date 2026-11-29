# Geschafft: zwei schnelle Chips behalten beide Änderungen; zwei Tests nachgeführt

PR #1896 · 29.11.2026 · Auftrag: Meldung des Auf-Kurs-Threads über den Koordinator, Geschafft-Test «Gefühl zurücknehmen» rot

## Was ist neu
- Nichts Sichtbares geändert, nur ein Fehler im Hintergrund behoben: Tippt man auf der Seite «Geschafft» kurz hintereinander zwei Chips (zum Beispiel das Gefühl «Gut» zurücknehmen und gleich eine neue Dauer wählen), blieb manchmal nur die zweite Änderung stehen und die erste kam zurück.
- **Ursache:** Jeder Chip schrieb die ganze Zeile aus der Kopie, die die Seite zuletzt gezeichnet hatte (`db.flowLog.put(withFeel(entry, f))`). War die Kopie noch alt, überschrieb der zweite Chip die erste Änderung (im Test blieb «good» stehen, «Received: good»). Auf dem Handy mit wenig Speicher kann das von Hand passieren; im Test war es je nach Last mal da, mal nicht. Der Test war nicht falsch.
- **Fix:** `changeEntry` in `src/lib/flowdb.js` liest die Zeile und schreibt sie in einer Transaktion, also immer auf dem Stand der Datenbank. Dauer-Chips, eigene Minuten und Gefühl auf «Geschafft» benutzen es.
- **Test:** `tests/feel.test.js` ruft zwei Änderungen gleichzeitig auf (Gefühl zurücknehmen, Dauer 60) und prüft beide Reihenfolgen; der Geschafft-Test bleibt unverändert und prüft die ganze Kette. Nichts gelockert.

- **Zwei Tests, die auf main rot waren** (in den Prüfungen dieses PR rot geworden, nicht von diesem Fix; sie ändern sonst nichts):
  - `touren-design.spec.js:141` suchte die Streckenkarte mit der Rolle «Bild». Seit PR 1892 (Anstiege auf der Karte) ist sie eine Gruppe mit Knöpfen. Der Test sucht jetzt den Namen der Karte, nicht die Rolle; die Prüfung «die Karte hat einen Namen» bleibt.
  - `hobby-meditation.spec.js:481` (Sanduhr, Zeit verborgen) lud neu, bevor die Wahl gespeichert war. Er wartet jetzt auf die gespeicherte Einstellung (`flow.medClock`).

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Die beiden Test-Fixes liegen in diesem PR statt in eigenen, weil dieser PR sonst wegen ihnen rot bleibt und der Zweig nur einen offenen PR zulässt; sie stehen in eigenen Zeilen der Wackelliste.
- App-Fix statt längerem Warten im Test, weil die Änderung wirklich verloren ging.
- Kein Neuigkeiten-Eintrag: für den Nutzer ändert sich nichts Sichtbares (wie bei PR 1871).
- Der Block-Knopf (`chooseBlock`) liest `entry.min` weiter aus der Seite, um «zurücknehmen» zu erkennen; geschrieben wird aber über `changeEntry`. Nicht weiter angefasst.

## Entscheide
- keine.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Einen Haken setzen, auf «Geschafft» eine Dauer und ein Gefühl wählen, dann das Gefühl wieder antippen und sofort eine andere Dauer: Gefühl ist weg, die neue Dauer steht.
