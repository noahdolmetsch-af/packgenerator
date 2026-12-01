# Vorher/Nachher-Bild bei jedem sichtbaren Update

Noah 30.11.2026 (Thread «Alle Releases mit Testanleitung auflisten»), Antwort «1a 2a 3a 4a 5a» auf die Frage, was bei vergangenen Updates noch besser dokumentiert werden kann: **3a** ab jetzt gibt es für jedes sichtbare Update automatisch ein Vorher/Nachher-Bild.

- Der Weg dafür gibt es seit 23.11.2026 (`npm run news:bilder`, Bilder in `public/news/<name>/`, Schieber «Vorher / Nachher» in Ich › Was ist neu), er war aber freiwillig: von 283 News-Dateien seit dem 23.11. haben 22 Bilder.
- Neu ist die **Pflicht mit Ausweg**: `tests/news-bild-pflicht.test.js` verlangt für jede News-Datei, die ein PR neu anlegt und die eine Zeile an genauer Stelle hat (`go` mit `steps`, ohne `where`), die Bilder oder einen Satz `ohneBild: '…'` in der Datei. Ohne genaue Stelle gibt es nichts zu zeigen und nichts zu verlangen.
- Verworfen: ein Workflow, der die Bilder nach dem Merge selbst macht und auf `main` schreibt (jeder Bot-Commit bekäme eine eigene Versionsnummer und die Nummerierung nach Merge-Reihenfolge geriete durcheinander); ein Workflow, der in den PR-Zweig schreibt (ändert den Kopf des PRs ohne neue Prüfung); nachträglich alle 1400 alten Updates (zu schwer, Bilder ohne den damaligen Stand sind falsch).
- Die Bilder kommen aus der Fiktivdaten-Welt (öffentlich), nicht aus Noahs Freigabe-Bildern: diese zeigen seine echten Daten und bleiben privat im Thread (Block 8).
