# Kursblick: Meine Anlagen, Wunschliste, neue Titel, Kosten der Bank und das Übungsdepot

Auftrag: Noah «1a 2b 3a 4b» (06.12.2026, «kursblick ausbauen»: Teil A und «Meine Anlagen» in einem Paket) und früher «1b 2a 3a 4b 5a» und «Später» wird «Jetzt» (30.11.2026, Thread «Kursblick»), «alles als 1 PR wenn möglich», Entscheid «Server-Teile als 2. PR» (01.12.2026). Dieser PR ist **Teil A**; Teil B (Zweitquellen EZB und CoinGecko, Monatswerte der Teuerung) braucht den Server `api/` und folgt in einem eigenen PR. Der Schlusskurs-Teil und das Übungsdepot (24.11.2026, Noah «ein fiktives Portfolio … zum Kurs von damals», «2a», «4a und b», «mit stückzahlen», «alle (1)–(4)») lagen lokal fertig und reisen hier mit.

## Was ist neu
- **«Meine Anlagen»** (`#/kurse/anlagen`, Noah 06.12.2026 «3a»): aus sieben Reitern werden vier (Heute, Gold, Meine Anlagen, Quellen). «Meine Anlagen» hat eine zweite Auswahl **Depot · Wunschliste · Meine Zahlen** (`#/kurse/anlagen/depot`, `/wunschliste`, `/zahlen`) und zeigt nur den gewählten Teil. «Entscheidung» steht jetzt am Ende der Seite «Gold». «Märkte» ist kein Reiter mehr und bleibt über «Vergleichen» und «Märkte» auf Heute erreichbar. **Alle alten Adressen gelten weiter** (`/portfolio`, `/wunschliste`, `/bestand`, `/entscheidung`, `/maerkte`) und zeigen denselben Inhalt; der passende Reiter leuchtet.
- **Teil «Wunschliste»** (`#/kurse/anlagen/wunschliste`, alt `#/kurse/wunschliste`): ein eigenes Übungsdepot für Titel, die man nur beobachten will (`Portfolio.svelte` mit `modus="wunsch"`, `wunsch.js`). Leerer Zustand: «Wunschliste anlegen» legt es mit einem erfundenen Beispiel an. Darunter die Karte **«Wunschliste gegen den Index»** (`WunschIndex.svelte`): Wunschliste, SMI und Welt-ETF auf Basis 100, mit Tabelle und Antippen.
- **«Neue Titel entdecken»** (`Entdecken.svelte`, `entdecken.js`) am Ende von «Märkte»: Vorschläge zu ETFs, Metallen, Rohstoffen und Tech; ein Tipp nimmt den Titel in die Märkte auf (Rückgängig für ein paar Sekunden). Titel, die schon da sind, fehlen in der Liste.
- **«Kosten bei deiner Bank»** (`Kosten.svelte`, `kosten.js`, Einstellung `kurse.gebuehren`) im Depot: die Gebührenstufen der eigenen Bank von Hand eintragen (bis Betrag, fest, Prozent; ändern, löschen mit Rückgängig), Beispiele für 1000, 5000 und 20 000 Franken und, was in den letzten 12 Monaten bezahlt wurde, gegen das, was die Tabelle ergäbe.
- **Übungsdepot** (vorher lokal): der Schlusskurs des gewählten Tages füllt den Preis ein (Wochenende: letzter Handelstag, Wechselkurs desselben Tages); Startkapital und Bargeld; «Liste einlesen» (CSV oder Text, `Titel;Stück;Preis;Gebühr`, nichts doppelt); Depot kopieren (ganz oder bis zu einem Tag); als Liste exportieren; auf das Startkapital zurücksetzen (mit Rückgängig); zwei Depots vergleichen; ein Beispielkonto mit erfundenen Zahlen.
- **Gold-Tabelle:** die Spalte heisst jetzt «Lage» statt «Position» (kleiner Fehler aus dem letzten PR).

## Was fällt weg oder rutscht tiefer
- Die Reiter **Entscheidung**, **Märkte**, **Depot**, **Wunschliste** und **Meine Zahlen** stehen nicht mehr in der Leiste: Entscheidung liegt am Ende von «Gold» (vorher eigener Reiter), Depot, Wunschliste und Meine Zahlen sind drei Teile in «Meine Anlagen» (ein Tipp mehr), Märkte öffnet man auf Heute über «Vergleichen». Neue Karten stehen am Ende ihrer Seiten (Märkte: nach den Vorschlägen; Depot: nach den Posten). Das Journal bekommt neben «Eintragen» die Knöpfe «Liste einlesen» und, im Menü des Depots, «Kopieren», «Als Liste exportieren» und «Zurücksetzen».

## Selbst entschieden
- «Neue Titel entdecken» legt Titel in die **Märkte** (dort liegt die Liste eigener Titel), nicht ins Wunschlisten-Depot; wer einen Titel in der Wunschliste verfolgen will, trägt ihn dort ein. Die Vorschläge sind keine Empfehlung; die Symbole kann die Cloud nicht prüfen, Kursblick zeigt bei einem unbekannten Symbol die gewohnte Meldung.
- Kostenanalyse **ohne Banknamen** und ohne Gebührentabelle im Repo (Regel «Privat», das Repo ist öffentlich): die Stufen schreibt die Person selbst.
- Die Wunschliste ist ein Depot der Art Übung mit der Marke «Beispiel», damit alles bestehende Werkzeug (Posten, Journal, Kopieren) ohne Umbau gilt; sie zählt nie für Gesamtbild, Ziele und Regeln.
- Index-Vergleich: SMI und Welt-ETF (SWDA.SW); fehlt der Welt-ETF (kein Dienst), sagt die Karte es und zeigt den Rest.
- **Noch nicht gebaut, bewusst als eigener PR:** «Gruppen im Bestand» (Gruppen in «Meine Zahlen» mit Umbenennen, Löschen und Rückgängig) und der Knopf «Depot CHF … ±x %» im Kopf der App (braucht den Knopf aus dem Design-Thread).
- Fertig-Regel: Absprünge sind die Reiter und Karten selbst; leere Zustände der neuen Karten erklären, warum sie leer sind; App-Stand ergänzt.

## Entscheide (eigene Datei `docs/decisions/kursblick-spaeter-a.md`)
- 01.12.2026: Server-Teile (Zweitquellen, Teuerung vom Bundesamt) als 2. PR.

## Stand im Plan (roadmap.md / vorhaben.md)
- Kursblick (vorhaben.md): Übungsdepot, Wunschliste, Entdecken und Kosten gebaut; offen: Zweitquellen, Teuerung vom Bundesamt, Gruppen im Bestand, Knopf im Kopf.

## Backup
- Eine neue Einstellung `kurse.gebuehren`; die Wunschliste und das Beispielkonto sind Einträge in der bestehenden Einstellung `kurse.journal`. Keine Schema-Änderung. Fehlen sie, gelten leere Gebührenstufen und keine Wunschliste.

## Prüfschritte (nach dem Merge auf der echten Seite)
0. Kursblick: oben vier Reiter (Heute, Gold, Meine Anlagen, Quellen). Eine alte Adresse wie `#/kurse/bestand` zeigt «Meine Anlagen › Meine Zahlen».
1. Kursblick › «Meine Anlagen» › «Wunschliste» › «Wunschliste anlegen»: ein Beispiel und darunter «Wunschliste gegen den Index».
2. Kursblick › Heute › «Märkte», ganz nach unten: «Neue Titel entdecken», bei einem Titel «Hinzufügen», dann «Rückgängig».
3. Kursblick › «Meine Anlagen» › «Depot», ein Übungsdepot, bei «Kosten bei deiner Bank» eine Stufe eintragen (bis 5000, 10 fix, 0,5 %): die Beispiele zeigen die Gebühr.
4. «Kauf oder Verkauf eintragen» mit Titel NESN.SW und einem Tag im letzten Monat: der Schlusskurs steht im Preisfeld.
