# Tests: Hürden für neue Tests (Schritt 4 des Test-Plans)

PR #1881 · 29.11.2026 · Auftrag: Noah «1-8» 26.11.2026 (Thread «Tests auf den neuen App-Stand bringen»), Schritt 4; Start freigegeben, nachdem die Test-Landkarte (PR 1800) gemergt war

## Was ist neu
- Nichts Sichtbares geändert, nur Tests, Skripte und Doku.
- **Keine neuen festen Wartezeiten:** `tests/test-huerden.test.js` prüft in jedem PR, dass keine Test-Datei mehr `waitForTimeout`-Aufrufe hat als in der Basis `tests/huerden-basis.json` (neue Datei: keinen). Die Basis hält den Stand von heute (289 Aufrufe in 171 Dateien); die Zahl darf nur sinken. Wer rot wird, wartet auf den Zustand statt auf Zeit.
- **Bereich im Kopf:** Eine neue Test-Datei nennt in den ersten zwölf Zeilen `// Bereich: <Name>` (Namen: `docs/tests.md`, dazu «Ganze App»). Die Test-Landkarte (`scripts/test-landkarte.mjs`) liest die Zeile vor Dateiname und Adresse. Die 1939 vorhandenen Dateien stehen als Altbestand in der Basis und bekommen die Zeile mit Schritt 6, Bereich für Bereich; nichts Altes wird jetzt angefasst. Steht die Zeile schon in einer alten Datei, muss der Name stimmen.
- **Welche Tests nennen diese Seite?** `node scripts/test-seite.mjs trips` (oder `"#/bikes?tab=care"`) listet jede Datei, die die Seite nennt, mit Etage, Bereich und Treffern; `--alle` zählt jede Seite. Ersetzt das Suchen von Hand vor einem PR, der eine Seite ändert.
- `scripts/test-huerden.mjs` prüft von der Kommandozeile und schreibt mit `--schreiben` die Basis neu, wenn eine Zahl gesunken ist.
- `docs/tests.md`: Abschnitt «Die Hürden», Schritt 4 steht auf «erledigt». `CLAUDE.md` («Tests») nennt die Hürde in einer Zeile.

## Was fällt weg oder rutscht tiefer
- nichts. Neue Test-Dateien ohne `// Bereich:`-Zeile oder mit `waitForTimeout` bricht der PR ab der Hürde; das ist die gewollte Wirkung.

## Selbst entschieden
- Die Hürden treffen nur Neues, mit einer Basisdatei für den Altbestand (nach der Regel «bis Schritt 6 wird nichts Altes entfernt»). Alle 1939 Dateien jetzt mit der Kopfzeile zu versehen, hätte jeden offenen PR mit Test-Dateien in Konflikte getrieben und ist Sache von Schritt 6.
- Die Hürde sagt nur «nicht mehr als in der Basis»; sinkt eine Zahl, bleibt die Basis zunächst höher (kein Rot für den, der eine Wartezeit entfernt). Neu schreiben mit `--schreiben`.
- Das Seiten-Skript zählt Adressen (`#/trips`), nicht Importe. Die Wächter, die ihre Adressen aus der App holen, stehen nicht in seiner Liste; sie laufen ohnehin bei jedem PR (docs/tests.md sagt das).
- Noch offene PRs mit neuen Test-Dateien ohne `// Bereich:`-Zeile werden nach dem Merge dieses PR rot, bis die Zeile dasteht. Das habe ich dem Bündler gemeldet.

## Entscheide
- keine (Noahs Plan «1-8» vom 26.11.2026 gilt).

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung. Im Test-Plan (`docs/tests.md`) steht Schritt 4 auf «erledigt».

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Nichts zu prüfen: Nichts Sichtbares geändert, nur Tests, Skripte und Doku.
