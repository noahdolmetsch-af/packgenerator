# Vorher/Nachher-Bild bei jedem sichtbaren Update (Pflicht mit Ausweg)

PR (offen) · 01.12.2026 · Auftrag: Noah «1a 2a 3a 4a 5a» (30.11.2026) auf die Vorschläge zu «vergangene Updates besser dokumentieren» (Thread «Alle Releases mit Testanleitung auflisten»), Paket B von drei

Nichts Sichtbares geändert, nur ein neuer Wächter und die Regel dazu: Ein PR mit einer neuen News-Datei bringt die Vorher/Nachher-Bilder seiner Zeilen mit oder sagt, warum es keine geben kann.

## Was ist neu
- **`tests/news-bild-pflicht.test.js`** und **`scripts/news-bild-pflicht.mjs`**: für jede News-Datei, die der Zweig gegenüber `main` neu anlegt und die eine Zeile an genauer Stelle hat, müssen Bilder in `public/news/<name>/` liegen (`npm run news:bilder`) oder `ohneBild: '…'` (ein Satz) in der Datei stehen. Auf `main` selbst und in einem Klon ohne `main` prüft der Test nichts. Sein Kern ist rein und einzeln getestet.
- `src/lib/news/README.md` (Abschnitt Bilder: «Pflicht») und `docs/regeln.md` Block 5 («Bilder in «Was ist neu»»).

## Was fällt weg oder rutscht tiefer
- nichts. Ältere News-Dateien bleiben wie sie sind.

## Selbst entschieden
- Pflicht nur für neue News-Dateien mit einer Zeile an genauer Stelle, die Ausnahme `ohneBild` braucht einen Satz (mindestens 12 Zeichen), damit nicht ein «n/a» genügt.
- Kein Workflow, der Bilder selbst schreibt (siehe Entscheid), und keine Bilder für die alten Updates.
- Keine News-Datei: nichts Sichtbares.

## Entscheide (eigene Datei `docs/decisions/update-bilder-pflicht.md`)
- 30.11.2026: Noah «3a»: Vorher/Nachher-Bild bei jedem sichtbaren Update.

## Stand im Plan (roadmap.md / vorhaben.md)
- «Alle Releases in der App»: Paket B gebaut. Offen: Paket C (Wochenrückblick, Geschichte fortschreiben).
