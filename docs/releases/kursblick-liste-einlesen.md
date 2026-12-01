# Kursblick Übungsdepot, Teil 3: eine Liste einlesen

24.11.2026 · Auftrag: Noah «mit stückzahlen» (24.11.2026, Thread «Kursblick»): die Titel und Stückzahlen seines Depotauszugs sollen ins Übungsdepot. Dritter von drei kleinen Schritten zum Übungsdepot. Baut auf Teil 1 auf (Schlusskurs des Tages).

## Was ist neu
- Im Journal gibt es **«Liste einlesen»** (`ListeSheet.svelte`; Lesen und Eintragen in `journal.js` `leseListe`, `uebernimmListe`): eine Datei (CSV oder Text) oder eingefügte Zeilen, eine Zeile pro Titel: `Titel;Stück;Preis;Gebühr`. Preis und Gebühr in Franken (Gold je Gramm) sind frei.
- **Ohne Preis** gilt der Schlusskurs des gewählten Tages (Teil 1).
- Jeder Titel wird ein Kauf mit der Marke **«Eröffnung»**, der ab dem gewählten Tag zählt; der echte Kauftag ist nicht bekannt (`ohneTag`, die Zeile «Der Tag des Kaufs war nicht bekannt …» steht im Journal).
- Dieselbe Liste **zweimal einlesen verdoppelt nichts**: ein Titel, der schon aus einer Liste da ist, wird ausgelassen und gezählt. Rückgängig geht für ein paar Sekunden.
- Zeilen, die Kursblick nicht versteht, werden mit ihrer Zeilennummer genannt und nicht eingelesen.
- **Privat:** die Datei wird auf dem Gerät gelesen (`File.text()`), nichts davon geht irgendwohin; zum Kursdienst gehen weiterhin nur Symbole.

## Was fällt weg oder rutscht tiefer
- nichts. «Eintragen» steht wie bisher im Journal, daneben neu «Liste einlesen».

## Selbst entschieden
- Als Trennzeichen gelten «;» und Tabulator, kein Komma (in der Schweiz Dezimalzeichen).
- Titel ohne Börsenkürzel (Fonds ohne Kurs, Obligationen, Optionen) gehören nicht ins Journal; sie bleiben bei «Werte von Hand» im Gesamtbild, falls jemand sie dort führen will.
- Fertig-Regel: kein neuer Ort, darum keine neue Seite; der Absprung ist der Knopf im Journal selbst; App-Stand ergänzt.

## Entscheide
- `docs/decisions/kursblick-liste-einlesen.md`.

## Stand im Plan (roadmap.md / vorhaben.md)
- Kursblick (vorhaben.md): Übungsdepot mit Kauf zum Kurs von damals, Startkapital und Liste einlesen sind damit gebaut; der Knopf im App-Kopf kommt aus dem Thread für den Kopf.

## Backup
- Das Journal (`kurse.journal`) bekommt an Einträgen den Wert `quelle: 'liste:SYMBOL'` (das Feld gibt es schon für «Eröffnung»). Kein neues Dexie-Schema, kein neues Feld, keine neue Einstellung; ein altes Backup liest sich wie vorher. `tests/kurse-journal.test.js` prüft Lesen, Eintragen, Doppelte und das Speichern und Lesen.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Kursblick › «Depot», ein Übungsdepot anlegen, im Journal «Liste einlesen».
2. `NESN.SW;100;90.5` einfügen und einen Tag wählen: «1 Zeile bereit», dann «Einlesen».
3. Dieselbe Zeile nochmals einlesen: «Nichts Neues eingelesen».
4. Eine Zeile ohne Preis (`SAP.DE;20`): der Preis ist der Schlusskurs des Tages.
