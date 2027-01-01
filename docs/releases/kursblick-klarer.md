# Kursblick klarer

PR folgt · 01.01.2027 · Auftrag: Noah «alles verbesser» (Thread «Kursblick mit impeccable testen», Impeccable-Test von `#/kurse`, Funde F1 bis F10)

## Was ist neu
- **Posten-Tabelle (F1):** am Handy Produkt, Totalwert, Gewinn und Gewinn %; «Alle Spalten» / «Weniger Spalten»; Schattenrand beim Scrollen; am Laptop bricht «Einstandskurs» nicht mehr ab.
- **Depot-Seite (F2):** Wert zuerst, kleine Knöpfe in einer Zeile, Depot-Auswahl nur bei mehreren Depots, am Computer zwei Spalten (`Cols`), leeres «Dein Gesamtbild» zugeklappt, gleich grosse Überschriften, Einstellungen als zugeklappte Zeilen.
- **Namen (F3):** «Wunschliste» überall; «Bestand von Hand» statt «Meine Zahlen» und «Mein Bestand».
- **Gold (F4):** der Reiter beginnt mit dem Preis und dem Vortag; die Titel-Seite von Gold hat einen Knopf dorthin.
- **Start am Handy (F5):** engere Zeilen, «Zeitraum des Diagramms» statt «Vergleichen mit».
- **Reparaturen:** «−0.0 %» ist neutral (F6, eine Stelle `ton()` in `format.js`); Hinweis am Handy «Tippe … und wische» (F7); Ideen: Zahlen mit Abstand (F8); Märkte: Kästchen mit Satz und 32-px-Fläche (F9); Kleinigkeiten (F10): % und «24 Monate» brechen nicht, «vorne/zurück» ohne Rot/Grün, Untertitel je Ansicht, Quellen ohne Leerzeilen, die ersten 8 Linien-Chips und «Mehr Titel».

## Was fällt weg oder rutscht tiefer
- Zweite Depot-Auswahl bei einem einzigen Depot → nur noch bei mehreren.
- «Dein Gesamtbild» ohne Werte → zugeklappt hinter «Gruppen und Ziele einstellen».
- Spalten Menge, Tag, Preis, Einstandskurs am Handy → hinter «Alle Spalten».
- Linien-Chips ab dem neunten → hinter «Mehr Titel».

## Selbst entschieden
- Die Fragen 1 bis 5 nicht einzeln beantwortet: die empfohlenen Varianten gebaut.
- Der Reiter Tageskurse leuchtet weiter auf Quellen, Märkte und Titel (so entworfen).
- Seite erklärt sich selbst: jede Ansicht hat einen eigenen Untertitel, nichts Neues über dem Inhalt, die Tabelle ist am Handy lesbar statt abgeschnitten.

## Entscheide
- 01.01.2027: Noah «alles verbesser» (`docs/decisions/kursblick-klarer.md`).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Kursblick › Meine Anlagen › Depot am Handy: Tabelle mit drei Spalten plus «Alle Spalten».
2. Reiter Gold: Preis zuerst.
3. Depot am Computer: Tabelle volle Breite, darunter zwei Spalten.
