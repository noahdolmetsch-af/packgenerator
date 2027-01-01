# Reparatur: Test «Mitnehmen» kennt die zwei neuen Chips unter Vorlagen

PR (nach dem Öffnen eintragen) · 01.01.2027 · Auftrag: Koordinator, Reparatur mit Vorrang (main rot bei `tests/e2e/mitnehmen.spec.js`, Handy)

## Was ist neu
- Nichts in der App. Der Test `tests/e2e/mitnehmen.spec.js` erwartet unter Vorlagen jetzt sechs Chips in der Reihenfolge der App: Vorlagen, Rennsetups, Bausteine, Bestes Material, Automatik, Taschen. Vorher standen dort vier; die zwei neuen kamen mit «Rennsetups und Bestes Material unter Vorlagen».

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Keine App-Änderung, darum keine News-Datei; `docs/app-stand.md` kennt die Zeilen «Rennsetups» und «Bestes Material» schon (`tests/appstand.test.js` ist grün).

## Entscheide
- Keine neue Entscheidung; es folgt der Reihenfolge aus `src/lib/nav.js`.

## Stand im Plan (roadmap.md / vorhaben.md)
- Nichts zu ändern.
