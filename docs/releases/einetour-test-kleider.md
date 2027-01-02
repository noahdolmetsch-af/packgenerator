# Test «Eine Tour, eine Seite» zählt die Kleider nicht mehr mit

Reparatur nach PR 2886 (Kleider nach der Fahrt erfassen) · Auftrag: Bündler, Vorrang-Reparatur (Thread «Kleider nach der Fahrt erfassen»). Keine Änderung an der App.

## Was ist neu
- Der Handy-Test `tests/e2e/einetour.spec.js` («b) back for 2 days without a ride») erwartete 15 Teile in der Gepäckliste. Seit PR 2886 stehen die Kleider in der Karte «Was hattest du an?» und nicht mehr in der Gepäckliste; die App zeigt richtig 12 Teile. Der Test zählt jetzt wie die App: ohne Essen und ohne Kleider.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Der Test liest die Kleider-Kategorien (`onbike`, `rain`, `offbike`, `shoes`, oder ein Teil mit Zone/Schicht) als eigene Liste, weil eine Testdatei keine Dateien mit Runen laden kann. Gleiche Regel wie `isClothing` in `src/lib/wardrobe.js`.
- Kein sichtbarer Unterschied in der App, darum keine Bilder und keine «Was ist neu»-Datei.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- keine

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts

## Prüfschritte (nach dem Merge)
1. `tests/e2e/einetour.spec.js` läuft auf Handy und Computer grün.
