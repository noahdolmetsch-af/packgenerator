# Ein Knopf in «Was ist neu» erscheint nur, wenn er etwas tut

19.12.2026 · Auftrag: Noah «Button funktioniert nicht. Bitte alle release notes buttons prüfen» (Thread «Knöpfe in «Was ist neu» reparieren»)

- «Ausprobieren» (Karte, Kachel auf Heute) und «Zeig mir» (Update-Fenster, Fenster «N Neuheiten seit …») stehen nur bei Neuigkeiten, die ein Ziel haben (`tryOf` in `src/lib/know/newsgo.js`).
- Grund: Bei `go: null` auf allen Zeilen gab es vorher trotzdem einen Knopf, der auf dieselbe Seite führte und nichts tat (PR 2480, 119 Neuigkeiten betroffen).
- Eine neue Stelle mit so einem Knopf prüft `tests/e2e/neu-knoepfe.spec.js`.
- 19.12.2026 (Noah: «Zu jedem release note möchte ich den richtigen link, sodass der nutzer beim klick immer genau an der neuen stelle landet»): Jede Neuigkeits-Datei hat ein Ziel (`go` mit `href`, besser mit `steps` oder `where`) oder sagt mit `// Ohne Stelle: <Grund>`, warum nicht. `tests/newsgo.test.js` prüft es.
- 19.12.2026 (Noah «a» auf «Bei rund 230 Neuigkeiten vom Oktober fehlt die genaue Stelle»): Die Zeilen der von Hand nummerierten Versionen (bis 0.234) führen zur Funktion von heute oder sagen mit ihrem damaligen Testschritt, wo die Neuerung steht (`src/lib/know/newsgo-map.js`). Eine Zeile ohne verlässliche Stelle bekommt keinen geratenen Link.
