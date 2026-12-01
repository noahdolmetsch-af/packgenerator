# Starttag: erst Packen

PR 1955 (Reparatur) · 01.12.2026 · Auftrag: Meldung des Bündlers (main rot: `shortcuts.spec.js:102`, App-Fehler aus PR 1937 «Ein Als Nächstes pro Tour»); Thread «Packen nach Taschen am Bike ausbauen»

## Was ist neu
- `tourStand` (`src/lib/tourpfad/stand.js`) kennt jetzt den Packtag: am Starttag vor «Packen abschliessen» (und ohne dass jemand losgefahren ist) steht die Tour in «Vorbereiten», nicht in «Unterwegs», und «Als Nächstes» ist «Packen». Vorher stand dort «Weiter mit Losfahren» vor dem Packen (die Tour-Seite, Heute und die Karten bei Touren lesen dieselbe Regel); `mainStep` und `currentStep` in `phase.js` wussten es schon.
- Der Tour-Pfad zeigt am Starttag entsprechend «Vorbereiten» als laufende Phase.

## Was fällt weg oder rutscht tiefer
- Nichts. Der Knopf am Starttag sagt «Weiter mit Packen», wie seit PR 1937 überall «Weiter mit …» (vorher «Weiter zu Packen»).

## Selbst entschieden
- Am Starttag geht «Packen» vor «Körper» und «Velo» (die sind Sache der Tage davor), damit der Knopf nicht «Weiter mit Körper» sagt, wenn man gerade losfahren will. Die Entscheidung steht in `docs/decisions/starttag-packen.md`.
- Tests: `tests/tourstand.test.js` (Packtag, mit «Packen abschliessen» und mit `goDays` wieder «Unterwegs»), `tests/e2e/shortcuts.spec.js` erwartet den neuen Knopftext.

## Entscheide (eigene Datei `docs/decisions/starttag-packen.md`)
- 01.12.2026: Starttag erst Packen (selbst entschieden, Meldung des Bündlers)

## Stand im Plan (roadmap.md / vorhaben.md)
- Nichts geändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Eine Tour planen, die heute startet und noch nicht gepackt ist.
2. Tour-Seite: der Hauptknopf unter dem Titel sagt «Weiter mit Packen»; «Meine Tour» auf Heute sagt dasselbe.
