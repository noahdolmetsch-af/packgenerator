# Start-Grenze der App auf 6 MB angehoben

PR #2905 · 02.01.2027 · Auftrag: Noah («b», dann «grenze gleich auf 6MB anheben … PR mit vorrang behandeln»), über den Koordinator

## Was ist neu
Nichts Sichtbares in der App, nur die Grenze der Grössenwache.

- **Vorher:** Der Start der App durfte 5,1 MB JavaScript laden; main lag bei 5,09 MB und hielt jeden PR an, der mehr als etwa 10 kB dazubrachte.
- **Jetzt:** 6,0 MB (`MAX_START_JS_BYTES` in `scripts/size-guard.mjs`). Die gelbe Warnung kommt ab 90 %, also ab 5,4 MB. `tests/size-guard.test.js` prüft die neue Zahl und die Warngrenzen.

## Was fällt weg oder rutscht tiefer
Nichts.

## Selbst entschieden
Keine Bilder nötig: keine sichtbare Änderung. Die Grenze gilt für den Start; die einzelnen Dateien behalten ihre Grenze von 3 MB.

## Entscheide (für decisions.md)
- `docs/decisions/start-grenze-6-mb.md`

## Stand im Plan (roadmap.md / vorhaben.md)
unverändert

## Prüfschritte (nach dem Merge)
Nichts von Hand.
