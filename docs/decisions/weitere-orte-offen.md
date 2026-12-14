# Weitere Orte: eine offene Liste unter Ich und im Menü

13.12.2026 · Quelle: Noah «2b» 13.12.2026 14:41 (alle zehn Vorschläge des kompletten Navigationstests der Reihe nach) und Noah 13.12.2026 17:52 («7-8 in 1 thread»), Vorschlag 7. Thread «Ich-Menü und Werkzeuge vereinfachen».

## Was gilt

- Die Orte ohne Reiter stehen **offen** in der Liste «Weitere Orte»: unter Ich (unter «Hilfe») und im Menü-Blatt am Handy, dieselben Zeilen in derselben Reihenfolge. Die eine Liste ist `MENU_MORE` in `src/lib/nav/menumore.js`; die Zeile «Hilfe und Funktionen» steht nur im Menü, weil Ich sie in der Gruppe «Hilfe» schon hat.
- Unter Ich stehen die Orte als **Chips in einer Zeile** (Name, Symbol; die Erklärzeile steht als Hinweistext am Chip), nicht als zehn Zeilen: Der Test `tests/e2e/ich-aufraeumen.spec.js` lässt auf Ich höchstens 20 Zeilen zu, zehn Listenzeilen machten 28 daraus und `main` rot (Reparatur 13.12.2026). Die Grenze bleibt; im Menü am Handy ist es weiter eine Liste.
- Die Orte unter Ich: Favoriten, Kursblick, Hören, Neue Gemeinden, Träume Wunschliste Ideen, Angebote und Anfragen, Projekt-Ablage, Meine KI-Projekte, Kleine Apps, Selten gebraucht.
- Das zugeklappte «Mehr» unter Ich heisst jetzt «Ausprobieren und Aufräumen» und enthält nur noch «Ausprobieren», «Aufräumen von Testdaten» und «Test- und Beispiel-Reste». Das sind keine Orte.
- Ich bleibt oben rechts (Noah 4a); Daten, Erinnerungen, Einstellungen und Hilfe bleiben dort.

## Selbst entschieden

- «Favoriten» und «Neue Gemeinden» kommen auch unter Ich dazu, damit die Liste wirklich gleich ist; vorher standen sie nur im Menü.
- Die Seiten unter Ich (Ideen, Angebote …) lassen das Menü-Symbol nicht leuchten (`lit: false`), damit sich das Leuchten nicht ändert.
- Jede Zeile behält ihre Erklärzeile; die Liste ist länger, aber nichts steht über dem Inhalt (Inhalt zuerst).
