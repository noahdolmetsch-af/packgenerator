# Tests Material: sprechende Namen und Bereich im Kopf

Thread «Tests auf den neuen App-Stand bringen» · 30.11.2026 · Auftrag: Noah «1-8» 26.11.2026, Schritt 6 (Bereich für Bereich)

Nichts Sichtbares geändert, nur Namen und Kopfzeilen von Testdateien im Bereich «Material» und eine Tabelle «alt → neu».

## Was ist neu
- Neun Testdateien heissen jetzt nach dem, was sie prüfen, statt nach dem Bauschritt (`v0540`, `gear`, `material0472` …). Die Tabelle steht in `docs/tests.md`, Abschnitt «Schritt 6».
- Jede dieser Dateien nennt `// Bereich: Material` (`head.spec.js` heisst jetzt `kopfleiste-hell.spec.js` und gehört zu «Aussehen und Bedienung»), und in den Kopfzeilen steht keine Versionsnummer mehr.
- `tests/huerden-basis.json` ist neu geschrieben, `tests/ci-scope.test.js` kennt den neuen Namen der Kopfleisten-Datei.
- Die Zahl «alt» im Bereich Material sinkt von 15 auf 4 (Landkarte).

## Was fällt weg
Nichts. Keine Zeile eines Tests ist geändert, nur Dateinamen und Kopfkommentare.

## Selbst entschieden
- Es wird nichts gelöscht, darum braucht dieser Schritt keinen Knopf von Noah. Die vier übrigen alten Dateien (`a-einzeln`, `abnahme045`, die zwei `-shots`) mischen Bereiche oder prüfen nichts; dafür kommt eine Frage an Noah.
- Ein Wackler beim Prüflauf (`material-ansichten.spec.js`, erster Test, `openHome`) steht auf der Wackelliste unter «beobachten»; einzeln lief er 7 von 7 grün.

## Prüfschritte (nach dem Merge)
1. `node scripts/test-landkarte.mjs` zeigt für «Material» weniger Dateien mit altem Namen.
2. Der Nachtlauf bleibt grün.
