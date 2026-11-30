# Tests Material: sprechende Namen und Bereich im Kopf

Thread «Tests auf den neuen App-Stand bringen» · 30.11.2026 · Auftrag: Noah «1-8» 26.11.2026, Schritt 6 (Bereich für Bereich)

Nichts Sichtbares geändert, nur Namen, Kopfzeilen und Aufteilung von Testdateien im Bereich «Material» und die Tabelle «alt → neu».

## Was ist neu
- Neun Testdateien heissen jetzt nach dem, was sie prüfen, statt nach dem Bauschritt (`v0540`, `gear`, `material0472` …). Die Tabelle steht in `docs/tests.md`, Abschnitt «Schritt 6».
- Jede dieser Dateien nennt `// Bereich: Material` (`head.spec.js` heisst jetzt `kopfleiste-hell.spec.js` und gehört zu «Aussehen und Bedienung»), und in den Kopfzeilen steht keine Versionsnummer mehr.
- `tests/huerden-basis.json` ist neu geschrieben, `tests/ci-scope.test.js` kennt den neuen Namen der Kopfleisten-Datei.
- Noah «Aufteilen, Bilder-Dateien löschen» (30.11.2026): `a-einzeln.spec.js` (fünf Fälle) und `abnahme045.spec.js` (fünf Fälle) sind auf zehn Dateien in ihren Bereichen verteilt (Wetter, Mein Tag, Kochen und Alltag, Kleider, Material, Aussehen und Bedienung, Velos und Pflege, Touren), mit den gemeinsamen Teilen `einzelideen-fixture.js` und `pf-laden.js`. Die zwei reinen Bilder-Dateien (`material0472-shots`, `v0540-shots`) sind gelöscht.
- Die Zahl «alt» im Bereich Material sinkt von 15 auf 0, die festen Wartezeiten insgesamt von 289 auf 280 (Landkarte).

## Was fällt weg
Zwei Dateien nur mit Bildern (`material0472-shots.spec.js`, `v0540-shots.spec.js`): sie liefen nur mit einer Umgebungsvariable, machten Bilder für Gestaltungsrunden und prüften nichts (Noah «Aufteilen, Bilder-Dateien löschen» 30.11.2026). Jede Aussage der übrigen Tests steht weiter, nur in der Datei ihres Bereichs.

## Selbst entschieden
- Die Umbenennungen brauchten keinen Knopf; für das Aufteilen und Löschen hat Noah auf der Karte im Thread entschieden.
- Ein Wackler beim Prüflauf (`material-ansichten.spec.js`, erster Test, `openHome`) steht auf der Wackelliste unter «beobachten»; einzeln lief er 7 von 7 grün.

## Prüfschritte (nach dem Merge)
1. `node scripts/test-landkarte.mjs` zeigt für «Material» weniger Dateien mit altem Namen.
2. Der Nachtlauf bleibt grün.
