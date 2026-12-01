# Kursblick Übungsdepot, Teil 2: Startkapital und Bargeld

24.11.2026 · Auftrag: Noah «ein fiktives Portfolio … Ein- und Verkäufe» und «4a und b möglich» (Startkapital beliebig, auch nur mit Stückzahlen; Thread «Kursblick», 24.11.2026). Zweiter von drei kleinen Schritten zum Übungsdepot.

## Was ist neu
- Ein **Übungsdepot kann ein Startkapital haben** (beliebiger Betrag in Franken, im Fenster «Depot hinzufügen/ändern»; `journal.js` `pruefeStart`, `kasse`).
- Mit Startkapital zeigt das Depot **Gesamtwert** (Bargeld plus Positionen), **Startkapital**, **Bargeld**, **Positionen jetzt** und die **Veränderung seit dem Start** in Franken und Prozent. Das Bargeld ist Start − Bezahltes (Gebühren inklusive) + Erlös + Dividenden.
- Kauft jemand für mehr als das Bargeld, wird **nichts gesperrt**: ein Satz sagt, dass das Bargeld unter null ist.
- **Ohne Startkapital** bleibt alles wie bisher: nur die Stücke werden verfolgt (Noahs «4b»).
- Das Startkapital gibt es nur im Übungsdepot; wird ein Depot zu «Echt», fällt es weg.

## Was fällt weg oder rutscht tiefer
- nichts. Bestehende Depots haben kein Startkapital und sehen aus wie vorher.

## Selbst entschieden
- Das Startkapital liegt im Depot (`start`), nicht als Eintrag im Journal: so zählt es nie in Rechnungen für Positionen oder Gewinne mit.
- Die Gewinnzeilen («Profit or loss» und so weiter) bleiben dieselben; die neue Zeile «Veränderung seit dem Start» rechnet gegen das Startkapital.
- Fertig-Regel: kein neuer Ort, darum keine neue Seite, kein neuer Absprung und kein neuer leerer Zustand; App-Stand ergänzt.

## Entscheide
- `docs/decisions/kursblick-startkapital.md`.

## Stand im Plan (roadmap.md / vorhaben.md)
- Kursblick (vorhaben.md): Übungsdepot mit Startkapital; «Liste einlesen» folgt.

## Backup
- Das Journal (`kurse.journal`) bekommt am Depot ein optionales Feld `start`. Kein neues Dexie-Schema und keine neue Einstellung; ein altes Backup ohne das Feld startet ohne Startkapital, ein neues Backup in einer alten App ignoriert das Feld (`lies` kennt es nicht und lässt es weg). `tests/kurse-journal.test.js` prüft Lesen, Ändern und Wegnehmen.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Kursblick › «Depot» › «Depot», Name schreiben, «Übung (erfunden)» wählen, 10000 als Startkapital.
2. Einen Kauf eintragen: das Bargeld sinkt, das Ganze bleibt ungefähr gleich.
3. Mehr kaufen, als das Bargeld hergibt: ein Satz sagt, dass es unter null ist, nichts wird gesperrt.
4. Das Depot ändern und das Startkapital leeren: nur die Positionen sind zu sehen.
