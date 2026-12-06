# Tempo: kleiner und agiler (Start und Seitenwechsel am Handy)

PR (Nummer steht im PR) · 05./06.12.2026 · Auftrag: Noah 05.12.2026 «app schneller machen», «1a 2a 3a 4a 5a», «alles in einem PR» (Thread «App doppelt so schnell machen»)

## Was ist neu
Alle Zahlen: Handy (390 breit, Rechner 4× gedrosselt), Noahs Backup vom 1.12. nur privat, echter Build, Stand vorher im selben Lauf abwechselnd gemessen, Blockierzeit = Summe der Ruckler über 50 ms.

- **Der erste Start nach einem Update** (jedes Mal, wenn Noah die App nach einer neuen Fassung öffnet): die Sicherung vor dem Update kopierte 35 MB über den Hauptfaden. Sie läuft jetzt in einem Arbeiter. Blockierzeit in den ersten 10 s: **7.3–7.8 s → 2.3–2.6 s**, Ruckler 44 → 22. Die Kopie ist vollständig (33 Tabellen, 1'449 Aktivitäten mit Kurven, Kopf mit «zuletzt geändert»), geprüft im echten Browser und im Test.
- **Heute, normaler Start:** die grossen Tabellen werden einmal gelesen statt fünf- bis zehnmal (Kilometerbuch 10× → 3×, Besuche 9× → 2×, Touren 34× → wenige, Gesundheitstage 37× → 8×): Anfragen an die Datenbank 849 → 748, Blockierzeit 10 s: 3.2 → 2.6 s (Median aus 5 Paaren), Ruckler 35 → 27. **Der sichtbare Inhalt von Heute braucht am Handy weiter rund 3 Sekunden (Ziel 2.5 s noch nicht erreicht);** die Messung zeigt, dass der Rest aus vielen kleinen Teilen besteht (Code laden und auswerten, Zeichnen), nicht mehr aus Lesen. Der Hauptbrocken dafür ist die Grösse (Teil 5 von Noahs Reihenfolge, noch offen).
- **«Was die App alles kann»** (`#/features`): Blockierzeit 2.6–2.9 s → 0.07–0.15 s, bis alles ruhig ist 3.9 s → 1.1 s. Die zugeklappte Liste «Ältere Updates» zeichnete 22'000 Elemente und lud 800 KB Texte; jetzt kommt beides erst beim Aufklappen.
- **Weitere Seiten** lesen schlank: Pässe 1.8 s → 0.3 s, Touren 0.65 → 0.46 s, Rückblick 0.43 → 0.31 s, Analyse 1.3 → 0.9 s (der Median wird mit einer Zahlenliste statt mit einer Vergleichsfunktion sortiert, 4× schneller, gleiches Ergebnis; erster Besuch, zweiter Besuch 1.8 → 0.8 s), Packen 0.77 → 0.48 s (die Pins fragen den Text eines Elements einmal statt für jede Funktion). Summe der Blockierzeit über 16 Seiten, je erster und zweiter Besuch: **14.2 s → 6.9 s (−51 %)**.
- Nichts Sichtbares geändert (keine Bilder).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Eine Datei für Neuigkeiten, Release und Entscheid für das ganze Paket (ein PR). Keine neue Funktion, daher keine Fertig-Regel-Teile.
- «Ältere Updates» zeichnet beim Aufklappen: der Tipp-Weg und die Texte sind gleich, die Liste erscheint einen Moment später.
- Gebündelt in einem Zweig statt in Teilen (Noah «alles in einem PR»); jeder Teil ein eigener Commit.
- Nicht angefasst: Seite einer einzelnen Fahrt (braucht die Kurven), die Kopien vor Import/Wiederherstellung/Abgleich (bleiben auf dem Hauptfaden), die Art, wie Heute seine 13 Lesungen abwartet (Regel JR1: nichts wächst unter dem Lesen).

## Entscheide (eigene Datei `docs/decisions/tempo-kleiner-agiler.md`)
- 05.12.2026: Listen lesen die Zusammenfassung, grosse Tabellen werden geteilt gelesen, die Kopie vor dem Update läuft im Arbeiter, zugeklappte Listen zeichnen nichts.

## Stand im Plan (roadmap.md / vorhaben.md)
- Tempo «viel kleiner und agiler»: Start/Seitenwechsel am Handy (Teil 1–4) erledigt; offen: Grösse (deutsche Texte 1 MB, 420 kleine Dateien, Ballast 29 % des Startcodes), Heute unter 2.5 s.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Die App nach diesem Update das erste Mal öffnen: Heute erscheint, Scrollen und Tippen gehen gleich, kein langer Halt.
2. «Was die App alles kann» öffnen: sofort da. «Neu in …» aufklappen, dann «Ältere Updates» und einen Bereich: alle Versionen sind da.
3. «Touren», «Rückblick», «Pässe» öffnen: gleiche Zeilen wie vorher.
4. Ich › Daten und Backup › Vor Updates: die Kopie vor diesem Update ist in der Liste.
