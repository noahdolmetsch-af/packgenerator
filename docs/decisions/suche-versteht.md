# Die Suche versteht Sätze, Suche nach Bedeutung, «In Worten erklären»

Thread «Suche verbessern und mit KI verknüpfen», Noah 19.12.2026.

## Auftrag
Noah 19.12.2026: «suche verbessern in der app. und intelligent mit ki verknüpfen. stand aktuell? und wie können wir es alles noch viel besser machen für den nutzer».

Befund mit 60 Suchanfragen in der gebauten App (erfundene Daten): 33 gut, 7 halb, 14 falsch, 6 nichts. Stichwörter 11 von 16 gut, ganze Sätze nur 4 von 14, Alltagswörter und Tippfehler 8 von 14, Fragen an die Daten 10 von 16. Ursache: die Suche verlangte jedes Wort als Teilstück (auch «wie», «ich»), kannte nur 20 Gruppen ähnlicher Wörter, und einige Antwortkarten griffen falsch («schlafsak» → Schlaf, «pneu» → Verschleiss wegen «neu», «welches velo am meisten km» → Monatszahlen).

## Noahs Antwort «1b 2b 3a 4b 5a» (19.12.2026)
1. **b**: alles zusammen in einem Umbau (nicht in Stufen).
2. **b**: Findet die Suche wenig, zeigt sie zusätzlich «Ähnliche Treffer», bei denen nur ein Teil der Wörter passt. Das ersetzt den Selbst-Entscheid «kein ODER-Ersatz» aus dem PR «Klarere Woche, bessere Suche».
3. **a**: Die Suche nach Bedeutung (ein kleines Modell im Gerät) ist ein Schalter unter Ich › Suche, aus bis man ihn einschaltet; das Modell lädt nur auf Tipp.
4. **b**: «In Worten erklären» mit der vorhandenen KI im Gerät gleich mitbauen.
5. **a**: Einmal im Monat eine leise Zeile unter Ich › Suche mit den häufigen Fragen ohne Antwort; die Liste bleibt nur auf dem Gerät.

## Was daraus folgt
- `src/lib/suche/verstehen.js` (rein): Füllwörter, Wortstämme, Alltags- und Schweizer Wörter, getrennte Verben («lade … hoch»). `searchAll`, `findFeatures`, `smartSearch` und `helpAnswers` nehmen diese Begriffe, wenn der Satz Wort für Wort nichts findet.
- Suche nach Bedeutung: Modell `Xenova/multilingual-e5-small` (q8, etwa 120 MB, gratis und öffentlich), Transformers.js von derselben Adresse wie «KI im Gerät»; die Zahlen der Funktionen werden einmal im Gerät gerechnet und in Cache Storage gehalten. Nie im Backup, nie im Abgleich. Die Suchwörter verlassen das Gerät nie.
- «In Worten erklären»: nur auf Tipp, nur wenn die KI im Gerät geladen ist, mit höchstens 8 Zeilen aus den Treffern.
- Fragen ohne Antwort: dieselbe Liste wie im Assistenten (`assistent/offen.js`, nur localStorage); eine Frage in der Suche, die gar nichts findet, kommt nach 4 Sekunden ohne Tippen dazu.
