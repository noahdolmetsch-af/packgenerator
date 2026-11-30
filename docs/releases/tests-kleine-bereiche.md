# Tests: fünf kleine Bereiche ohne alte Namen und Versionsnummern

Thread «Tests auf den neuen App-Stand bringen» · 30.11.2026 · Auftrag: Noah «1-8» 26.11.2026, Schritt 6 (Bereich für Bereich), Schritt 3 und Schritt 8 erledigt

Nichts Sichtbares geändert, nur Dateinamen und Kopfzeilen von Testdateien.

## Was ist neu
- Fünfzehn Testdateien haben `// Bereich: …` und keine Versionsnummer mehr im Kopf: Mein Tag (2), Auswerten und Analyse (4), Wi gaht's und Fragen (2), Packen (3, die Prüfungen vor und nach der Tour und die Begründungszeile), Kleider (4).
- Die vier Kleider-Dateien heissen jetzt `kleiderschrank-…` statt `wardrobe042` und `wardrobe045`. Die Tabelle «alt → neu» steht in `docs/tests.md`, Abschnitt «Schritt 6».
- `docs/tests.md`: Schritt 3 steht als erledigt (Adressliste PR 1843, Fenster-Test mit vier Uhrzeiten PR 1805; beide laufen schon jede Nacht), Schritt 6 nennt die erledigten Bereiche.
- Der Kommentar in `tests/e2e/list047.spec.js` nennt den neuen Dateinamen.
- `docs/regeln.md`, Block 7: neue Regel «Tests nach dem Alltag» (vier Etagen, Alltagswege in jedem PR, Hürden für Neues, alte Tests nur bereichsweise mit Tabelle «alt → neu» und Noahs Ja fürs Aufteilen, Zusammenführen und Löschen). Quelle ist Noahs «1-8» vom 26.11.2026; es wird keine alte Regel ersetzt. Damit ist Schritt 8 erledigt.
- Die Zahl der alten Dateien in diesen Bereichen sinkt auf 0.

## Was fällt weg
Nichts. Keine Zeile eines Tests ist geändert.

## Selbst entschieden
- Der Kommentar in `src/lib/bikes/tap.js` nennt noch `tests/wardrobe045.test.js`; ich lasse ihn, damit der PR keinen App-Code berührt (er würde sonst Seiten-Tests nachziehen). Er wird mit der nächsten Änderung an dieser Datei angepasst.
- Die zwei grossen Kleider-Browserdateien mischen mehrere Aussagen (Import Schritt 2, Zwiebel, Logbuch; Ordnung, Foto, «Was ziehe ich heute an?»). Sie bekommen nur einen Namen, kein Aufteilen; das wäre eine eigene Frage an Noah.
- Feste Wartezeiten bleiben, wie sie waren (`puls`, `werte-ueberall`, `tages-check`); das ist Sache der Wackel-Runde.

## Prüfschritte (nach dem Merge)
1. `node scripts/test-landkarte.mjs` zeigt für Mein Tag, Auswerten, Wi gaht's, Kleider keine alten Dateien mehr.
2. Der Nachtlauf bleibt grün.
