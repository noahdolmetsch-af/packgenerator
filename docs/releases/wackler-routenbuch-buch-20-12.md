# Wackler routenbuch-buch.spec.js:9 («Anrufe»: Haken nach dem Neuladen weg)

PR 2523 · Auftrag: Koordinator, Fund aus dem Thread «App kleiner» (PR 2515). Nur Tests, keine App-Änderung. Kein Test wird gelockert, kein festes Warten, keine Frist verlängert.

## Was ist neu
- **`routenbuch-buch.spec.js` Zeile 92 («Expected: checked, Received: unchecked»):** Das Kästchen «Angerufen: …» wird beim Antippen sofort sichtbar gesetzt, der Haken wird aber erst einen Augenblick später in die Tabelle `meta` geschrieben (`setTick` in `bookstore.js`). Der Test lud direkt danach neu; kam das Neuladen vor dem Schreiben, war der Haken weg (rot in 1 von 3 Läufen auf einem main-Bau, im Retry grün). Jetzt wartet der Test, bis der Haken in der Tabelle steht (`expect.poll` auf den Eintrag `routenbuch-haken:…`), und lädt erst dann neu.
- **Dieselbe Datei, «Rückgängig» am Schluss:** `getByRole('button', { name: 'Rückgängig' }).first()` konnte eine ältere Meldung mit «Rückgängig» treffen. Der Test wählt die Meldung jetzt über ihren Text («Buchdaten von diesem Gerät entfernt.»).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Beide Änderungen stehen nur im Test; in der App läuft nichts falsch (ein Mensch tippt langsamer als der Test).
- Nicht nachgestellt: lokal war der alte Test bei mir 20 von 20 grün (6 Prozesse). Die Ursache folgt aus der Fehlermeldung (Haken nach dem Neuladen nicht gesetzt) und dem Code; nach der Änderung 12 von 12 grün (Handy und Computer).
- Keine sichtbare Änderung, deshalb keine Bilder.

## Entscheide (für decisions.md)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts von Hand: der Test läuft in der nächsten vollen Prüfung grün.
