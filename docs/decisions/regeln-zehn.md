# Zehn Regeln statt neun Blöcken

21.12.2026 · Quelle: Noah 21.12.2026 17:13 («1-5a») auf die fünf Fragen des Koordinators und Noah 17:14 («meldungen wie bisher») zu Frage 4. Fragen: 1) Eine einzige Quelle: a) nur `docs/regeln.md` gilt, die anderen Orte verweisen. 2) «Fünf Orte, ein PR pro Ort, höchstens 5 offen»: a) streichen. 3) Nachtlauf: a) zwei rote Nächte nacheinander, dann keine neuen Funktionen bis grün, Reparaturen gehen weiter. 4) Weniger Meldungen: Noah wählte «b», Meldungen wie bisher. 5) Kurz und lesbar: a) neu schreiben mit Entwurf zum Lesen. Der Entwurf lag in `/mnt/project-files/entwuerfe/regeln-kurz-2026-12-21/entwurf.md`.

## Was gilt

- `docs/regeln.md` hat zehn Regeln, jede mit Datum und Quelle und höchstens zwei Sätzen; `tests/regeln-doku.test.js` hält diese Form (vorher: neun Blöcke mit Datum und Quelle, höchstens drei Sätze, also strenger geworden).
- Die Abläufe von Bündler, Koordinator, Nachtlauf und Tests stehen in `docs/ablauf-technik.md` und wiederholen die Regeln nicht.
- Projekt-Anweisung und Gedächtnis zeigen nur noch auf `docs/regeln.md` (Regel 10); die Projekt-Anweisung ändert der Koordinator nach Noahs Ja.
- Wortlaut aller früheren Fassungen: `docs/regeln-archiv.md`, Abschnitt «Ersetzt am 21.12.2026».

## Was wegfällt oder sich ändert

- Weg: «Fünf Orte, ein PR pro Ort», «höchstens 5 Ort-PRs offen», «Fertige Pakete lokal abwarten bis Platz» (Frage 2a; die Orte bleiben als Besitzer der Themen).
- Weg: «Pushen erst mit Noahs angehängter Nachricht» (passte nicht mehr zu «keine Merge-Freigabe» und «selbständig weiter»); «schliessen NNN», «Ja force push NNN» und Workflow-Dateien bleiben bei Noah.
- Weg: «Funktionsstopp aufgehoben» und die Ausnahme «Auswerten P0 bis P2 erst auf Noahs Wort» (erledigt, Verlauf).
- Geändert: Nachtlauf. Vorher warteten ab einer roten Nacht alle PRs mit App-Code; jetzt kommen ab zwei roten Nächten keine neuen Funktionen online, Reparaturen, Tests und Doku fahren mit (Frage 3a). Das ist lockerer als vorher, Noahs ausdrückliche Wahl; der Koordinator hatte b (heutige Regel) empfohlen.
- Geändert: Die Tipp-Regel («Höchstens zwei Tipps») und «Als Nächstes» stehen jetzt unter «Tests» in `docs/ablauf-technik.md`.
- Gleich geblieben: Meldungen wie bisher (Frage 4b): Ergebnis, Blocker oder Frage, Stand 12 und 18 Uhr.

## Selbst entschieden

- Der Form-Test sagt «höchstens zwei Sätze»; Quellenklammer und Anführungen zählen nicht mit. Er ist damit strenger, nicht lockerer.
- Die Technik wurde verschoben, nicht kopiert; die CI-Auswahl bleibt nur in `CLAUDE.md`.
