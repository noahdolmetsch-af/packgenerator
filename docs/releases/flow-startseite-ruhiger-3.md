# Heute abhaken, der Rest der Woche mit einem Tipp

PR folgt · 01.01.2027 · Auftrag: Noah «alles umsetzen, mit Bildern vorher» (Thread «Flow-Startseite mit impeccable testen»); Bilder in `notes/impeccable-flow-2027-01-01/runde3/`

## Was ist neu
- **Leere Tage als eine Zeile** (`WeekGlance.svelte`): am Handy zwei oder mehr leere Tage ab heute als «Fr bis So: noch nichts geplant»; am Computer bleiben sieben Spalten.
- **Rest der Woche verteilen** (`RestWoche.svelte`, `restwoche.js`): ab Donnerstag «5 Einheiten offen: Rest der Woche verteilen»; ein Tipp plant die offenen Wochenziele auf die übrigen Tage (höchstens zwei je Tag, aus den Vorschlägen von `weekPlan`), Rückgängig 8 Sekunden. Nichts wird von selbst geplant.
- **«Wie war's?»** (`FeelAsk.svelte`): Strecke und Zeit zuerst, der Rest hinter «Mehr».
- **Im Januar** (`JahresZeile.svelte`): zwei Chips unter «Meine Wochenziele», «Dein Sportjahr 2026» und «Ziele für 2027».
- **Kachel-Unterzeilen** (`words.js`): «offen», «offen · 10», «offen · Yoga Studio», «noch 3×», «im Soll» statt fünf Formulierungen; am Handy nur im Tipp-Text und für Vorleser sichtbar.
- **Silvester-Wächter** (`tests/datumsgrenzen.test.js`): Datumsfunktionen an 14 Kalenderkanten.

## Was fällt weg oder rutscht tiefer
- Die umrahmten Zeilen für leere Tage am Handy fallen weg (eine Zeile statt zwei oder drei).
- «0 von 3», «täglich · offen» und «Yoga Studio offen» als Kachel-Unterzeile fallen weg (neue Wörter oben).
- Puls, Zonenminuten, kcal und Schritte in «Wie war's?» rutschen hinter «Mehr».

## Selbst entschieden
- Jahreswechsel als kleine Fassung (zwei Chips), weil die grosse Karte schon im Challenge-Thread umgebaut wird; die Zahlen des Jahres rechnet nur die Sportjahr-Seite.
- Der Silvester-Wächter läuft bei jedem Unit-Lauf, nicht nur nachts.
- Die Seite wird kaum kürzer (4472 statt 4477 Pixel am Handy): eingesparte Zeilen und zwei neue Zeilen gleichen sich aus.
- Selbstprüfung «erklärt sich die Seite selbst»: besser (weniger leere Rahmen, der nächste Schritt der Woche steht da), nichts Neues über dem Inhalt, nichts schlechter.

## Entscheide (eigene Datei `docs/decisions/flow-startseite-ruhiger-3.md`)
- 01.01.2027: Noah «alles umsetzen, mit Bildern vorher».

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts betroffen
