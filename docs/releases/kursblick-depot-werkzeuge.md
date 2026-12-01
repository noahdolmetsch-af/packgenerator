# Kursblick Übungsdepot, Teil 6: exportieren, zurücksetzen, vergleichen

24.11.2026 · Auftrag: Noah «alle (2) Zwei Depots nebeneinander vergleichen. (3) Als Liste exportieren, das Gegenstück zum Einlesen. (4) Alles zurücksetzen auf das Startkapital, mit Rückgängig» (24.11.2026, Thread «Kursblick»).

## Was ist neu
- **Als Liste exportieren** im Menü des Depots (`journal.js` `exportListe`): eine Datei `<Depotname>.csv` mit Titel, Stück und Durchschnittspreis in Franken; «Liste einlesen» nimmt sie wieder an. Die Datei entsteht auf dem Gerät, nichts wird gesendet.
- **Zurücksetzen** im Menü des Depots (`setzeDepotZurueck`): fragt zuerst, dann gehen alle Einträge; Name, Art, Startkapital und die Marke «Beispiel» bleiben; Rückgängig für ein paar Sekunden.
- **Depots vergleichen** (`DepotVergleich.svelte`): ab zwei Depots eine Karte mit dem gewählten Depot neben einem anderen, das man wählt: Positionen jetzt, Bargeld (wenn eines ein Startkapital hat), Eingezahltes, Gewinn in Franken und Prozent, dazu ein Diagramm «Gewinn im Lauf der Zeit» (Positionen jetzt minus netto Eingezahltes, mit Tabelle und Antippen wie bei den anderen Diagrammen).

## Was fällt weg oder rutscht tiefer
- nichts. Zwei neue Einträge im bestehenden Menü des Depots, eine neue Karte zwischen den Positionen und dem Journal, nur mit zwei oder mehr Depots.

## Selbst entschieden
- Das Diagramm vergleicht den **Gewinn in Franken**, nicht den Wert: so sind Depots mit und ohne Startkapital und mit verschiedener Grösse fair nebeneinander.
- Exportiert werden nur gehaltene Titel mit dem Durchschnittspreis; Käufe und Verkäufe einzeln bleiben im Journal (ein Export der einzelnen Einträge wäre eine eigene Sache).
- Die Tage des Diagramms sind die Handelstage des Goldkurses vom ersten Eintrag an, höchstens etwa 160 Spalten.
- Fertig-Regel: Absprung sind die Menüs und die Karte auf der Seite selbst; App-Stand ergänzt.

## Entscheide
- `docs/decisions/kursblick-depot-kopieren.md`.

## Stand im Plan (roadmap.md / vorhaben.md)
- Kursblick (vorhaben.md): die Werkzeuge für Übungsdepots, die Noah am 24.11.2026 genannt hat, sind damit gebaut.

## Backup
- keine Datenänderung: Export und Vergleich lesen nur; Zurücksetzen leert die Einträge eines Depots im Journal (`kurse.journal`), wie ein Löschen aller Einträge.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Kursblick › «Depot», einen Kauf eintragen, Menü des Depots › «Als Liste exportieren»: eine Datei kommt.
2. Ein zweites Depot mit einem Kauf anlegen: die Karte «Depots vergleichen» zeigt beide.
3. Menü › «Zurücksetzen», bestätigen: die Einträge sind weg, das Startkapital bleibt; «Rückgängig» bringt alles zurück.
