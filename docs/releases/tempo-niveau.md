# Dein Tempo nach Steigung, Teil 2: das Niveau des Tages

PR (noch nicht geöffnet) · 07.12.2026 · Auftrag: Noah «damit jetzt fortfahren» (Thread «Lernen: Tempo nach Steigung aus GPX»), baut auf dem Paket «Tempo nach Steigung» auf (`docs/releases/tempo-steigung.md`)

## Was ist neu
- Die Probe in «Tempo nach Steigung» zeigt eine **dritte Schätzung**: die Kurve mit dem **Niveau des Tages**. Die Form der Kurve (wie viel langsamer du bei mehr Steigung wirst, als Anteil des Tempos im Flachen) bleibt für alle Fahrten gleich; das Niveau (km/h im Flachen) hängt vom Tag ab: von deinem **Velo auf seinem Untergrund** (ab 3 Fahrten dort, `CELL_N`) und von **langen Tagen** (ab 80 km, nur wenn deine langen Fahrten mindestens 5 % langsamer waren, höchstens 50 %).
- Unter der Probe stehen die gelernten Niveaus je Velo und Untergrund und die Verlangsamung langer Tage; ohne sie steht das Niveau über alle Fahrten und wie viele Fahrten ein Velo auf einem Untergrund braucht.
- «Deine nächsten Touren im Vergleich» (so heisst die Zeile jetzt) nennt bis zu drei Zeiten: mit dem Tag (Velo, Untergrund, Tageslänge der Tour), nach Steigung und nach deiner Regel.
- Rechnung `learnModel`, `predictLevelHours` und `backtest` in `src/lib/tempo-steigung.js`; die Zeilen von `tempoRides` (`src/lib/review/werte.js`) tragen die Tabelle `grades` mit.

## Was fällt weg oder rutscht tiefer
- nichts. Die Fahrzeit überall in der App bleibt bei deiner Regel; «besser» steht nur, wenn die Probe es mit mindestens einem Prozentpunkt Vorsprung sagt.

## Selbst entschieden
- Prüfregel Block 1: (1) die Probe-Zeile nennt in einem Satz, welche Schätzung am besten passt; (2) nichts Neues über dem Inhalt, die Zeilen stehen in der bestehenden Karte; (3) nichts wurde schlechter, keine bestehende Zahl ändert sich.
- Die Form der Kurve gilt für alle Tage, nur das Niveau ändert sich: so reichen schon wenige Fahrten pro Velo. Ein Velo mit nur 1–2 Fahrten nimmt das Niveau aller Fahrten.
- Ist ein langer Tag langsamer, rechnet das Niveau aus den kürzeren Tagen, damit die Verlangsamung nicht doppelt zählt.

## Entscheide (eigene Datei `docs/decisions/tempo-niveau.md`)
- 07.12.2026: Teil 2 nach Noahs «damit jetzt fortfahren» (Verweis).

## Stand im Plan (roadmap.md / vorhaben.md)
- Dient der Klarheit; keine Änderung an Plan-Dateien.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. `#/debrief/pace` öffnen, zu «Tempo nach Steigung» scrollen (mit 5 Fahrten, die ihre Steigungen haben).
2. Die Probe-Zeile nennt drei Abweichungen (Regel, Kurve allein, Kurve mit Niveau).
3. Darunter steht dein Niveau je Velo und Untergrund, wenn ein Velo 3 Fahrten auf einem Untergrund hat.
