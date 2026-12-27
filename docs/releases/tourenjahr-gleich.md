# Tourenjahr gleich

Auftrag: Zahlen-Abgleich vom 27.12.2026 (Thread «Gesamtklicktest mit meinen Daten»), Fortsetzung von «Tourenzahlen gleich» (PR 2538), Lücke dort.

## Was ist neu
- Auswerten › Jahr: «Dein Tourenjahr 2026» zeigte 20 Touren, Touren und Rückblick zeigten 18. Grund: das Tourenjahr zählte die zwei erfundenen Beispiel-Touren noch mit. Jetzt lesen Tourenjahr, Jahreszeile (Heute), Tourenbuch-Geschichte, «Gelernt», «Chronik» und die Datenquellen dieselbe Tourenliste wie Touren und Rückblick (`listTrips`).
- Neuer Test `tests/tourenzahlen-stelle.test.js`: eine Seite, die Touren zählt, darf `homeTrips` nicht mehr aufrufen.

## Was fällt weg oder rutscht tiefer
- nichts (nur eine Zahl ändert sich: zwei Beispiel-Touren zählen nicht mehr mit)

## Selbst entschieden
- Die Zeile «Meine Touren: 24 Touren · 9 warten» (Handy) zählt Zeilen der Liste (18 Touren plus 6 hochgeladene Fahrten); nicht geändert, nur gemeldet.
- «Alle 50 Touren zeigen» in der Analyse nicht angefasst (Tour-Zeilen im Zeitfenster).
- Selbstprüfung (Block 1): nichts Neues auf der Seite, nichts überladen, nichts schlechter.
- Tests: nichts gelockert, ein Wächter neu.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- `docs/decisions/tourenjahr-gleich.md`

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren öffnen: «n Touren gefahren in 12 Monaten».
2. Auswerten › Jahr: «Dein Tourenjahr» zeigt dieselbe Zahl (wenn alle Touren aus diesem Jahr sind).
3. Auswerten › Datenquellen: die Zeile der Touren nennt eine Zahl ohne Beispiel-Touren.
