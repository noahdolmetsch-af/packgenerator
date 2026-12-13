# Handy-Wächter laufen bei jedem PR mit Sichtbarem mit

Auftrag: Noah «bündeln: 1a wächter 1a» (13.12.2026 14:00, «wächter 1a» 15:00), weitergegeben vom Koordinator. Der Grund: Am 13.12. haben drei PRs `main` rot gemacht, weil diese Wächter erst nach dem Merge in der vollen Prüfung liefen.

## Was ist neu
- `scripts/ci-scope.mjs`: Neue Liste `HANDY_WAECHTER` mit den vier Tests Handy-Breite (`live.spec.js` mit dem Zoom auf 130 Prozent, `look.spec.js`), Handy-Dichte (`handy-dichte-waechter.spec.js`) und Bausteine (`bausteine-waechter.spec.js`). Die Funktion `handySpecs` gibt sie zurück, sobald ein PR etwas Sichtbares ändert: eine Seite, einen Baustein, ein Stilblatt oder einen deutschen Text unter `src/`. News-Zeilen, Docs, News-Bilder und reine Testdateien zeigen nichts und lösen sie nicht aus.
- Sie kommen nach der normalen Auswahl dazu (wie die gemeinsamen Teile), zählen also nicht gegen die Grenze von etwa 60 Handy-Tests für kleine PRs: auch ein kleiner PR führt sie aus. Das ist die Ausnahme zu «Kleine PRs nur mit den betroffenen Tests» (Block 7 in `docs/regeln.md`, seit PR 2353).
- Auch ein PR, der sonst nichts liefe (nur deutscher Text), startet jetzt diese vier. Nach einem Update mit `main` laufen sie nur, wenn `main` selbst etwas Sichtbares gebracht hat (`extraSpecs` ersetzt `sharedSpecs` in der Update-Prüfung).
- `tests/ci-scope.test.js`: neue Tests für die Liste, die Auslöser, die Nicht-Auslöser und die Update-Prüfung.

## Was fällt weg oder rutscht tiefer
- nichts. Die Prüfung wird nur länger: etwa 5 Minuten mehr bei jedem PR mit Sichtbarem (zu messen beim ersten sichtbaren PR nach dem Merge). Die Nachtprüfung läuft unverändert weiter.

## Selbst entschieden
- «Sichtbar» heisst: eine Datei unter `src/` mit Endung `.svelte`, `.css` oder `.js`, ohne News und ohne die Verdrahtungsdateien des deutschen Index. Ein deutscher Text zählt mit, weil ein längerer Satz am Handy die Breite sprengen kann.
- Keine Änderung an `deploy.yml` selbst: die Auswahl steckt im Skript, das der Workflow schon aufruft. Kein Test gelockert, keine Zeit verlängert.
- Dieser PR selbst ist ein «Schwerer» (Skript), er wird mit dem Label «voll» geprüft; dabei laufen die vier Tests einmal ganz mit.

## Entscheide (für decisions.md)
- keine neuen (Noahs Entscheid steht in `docs/decisions/buendeln-waechter-handy.md`)

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts Sichtbares in der App. Beim nächsten PR mit einer Seitenänderung zeigt der Schritt «scope» in der Prüfung (`specs=`), dass `live.spec.js`, `look.spec.js`, `handy-dichte-waechter.spec.js` und `bausteine-waechter.spec.js` dabei sind.
