# Kursblick Übungsdepot, Teil 4: ein Depot kopieren, auch bis zu einem Tag

24.11.2026 · Auftrag: Noah «das bestehende kopieren, editieren …» und «(1) Kopie ab einem Tag, also was wäre gewesen, wenn» (24.11.2026, Thread «Kursblick»).

## Was ist neu
- Im Menü eines Depots gibt es **«Kopieren»** (`KopieSheet.svelte`, `journal.js` `kopiereDepot`): Name der Kopie (Vorschlag «Name Kopie»), «Alles» oder «Bis zu einem Tag» (der Tag zählt mit).
- Die Kopie steht gleich nach dem Original, hat neue Einträge mit eigenen Ids und das Startkapital des Originals; sie wird sofort ausgewählt.
- **Eine Kopie ist immer ein Übungsdepot**: die Kopie eines echten Depots zählt nie doppelt für Gesamtbild, Ziele und Regeln.
- Das Original bleibt unberührt; die Kopie lässt sich wie jedes Depot ändern, umbenennen, löschen, mit Käufen und Verkäufen weiterführen. Rückgängig geht für ein paar Sekunden.

## Was fällt weg oder rutscht tiefer
- nichts. Der neue Eintrag «Kopieren» steht im bestehenden Menü des Depots.

## Selbst entschieden
- «Bis zu einem Tag» schliesst den Tag ein (was an diesem Tag eingetragen wurde, ist dabei).
- Marken wie «Eröffnung» und «Tag unbekannt» bleiben in der Kopie erhalten.
- Fertig-Regel: kein neuer Ort, darum keine neue Seite; der Absprung ist das Menü des Depots; App-Stand ergänzt.

## Entscheide
- `docs/decisions/kursblick-depot-kopieren.md`.

## Stand im Plan (roadmap.md / vorhaben.md)
- Kursblick (vorhaben.md): Kopieren des Übungsdepots gebaut; Beispielkonto, Exportieren, Zurücksetzen und Vergleichen folgen.

## Backup
- keine Datenänderung: eine Kopie ist ein gewöhnliches Depot im Journal (`kurse.journal`), kein neues Feld, kein neues Schema.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Kursblick › «Depot», zwei Käufe an verschiedenen Tagen eintragen.
2. Menü des Depots › «Kopieren», «Bis zu einem Tag» und den Tag dazwischen wählen: die Kopie hat nur den ersten Kauf.
3. In der Kopie einen weiteren Kauf eintragen: das Original hat weiter seine zwei Einträge.
4. Eine ganze Kopie anlegen und gleich «Rückgängig» tippen.
