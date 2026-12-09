# Suche: das genaue Wort zuerst

PR #<Nummer> · 09.12.2026 · Auftrag: Noah «1a 2a 3a 4a» (Navigations-Test, Verbesserung 1a; Thread «Täglichen impeccable-Test um 4:40 einrichten»)

## Was ist neu
- Unter den Seiten steht zuerst die, die so heisst wie das Suchwort, dann eine, die früher so hiess (`altenamen.js`, zum Beispiel «Plan anpassen» → Wochenplan), dann Namen, die mit dem Wort beginnen, dann Namen, die es enthalten, zuletzt Seiten, die es nur erwähnen (`searchAll` in `src/lib/search.js`). Vorher kam «Heute abhaken» vor «Training», und das Ergebnis hing von der Reihenfolge der Liste ab.
- Passt eine Seite genau (oder unter ihrem alten Namen), steht sie vor den Aktionen und Enter öffnet sie: «Plan anpassen» öffnet den Wochenplan statt «Hilf mir planen» (Noah «Name vor Aktion» 09.12.; `exactPage` in `search.js`, Zeile mit `data-search-exact` in `Search.svelte`).
- Enter öffnet die erste Zeile, die auf dem Bildschirm steht (eigene Dinge, Seiten, Funktionen, Rest; `enterRow` in `src/lib/nav/Search.svelte`); vorher öffnete es die erste Zeile der Rangliste, und das war am Computer manchmal eine andere Seite («Tourenbuch» öffnete «Mit Freunden»).

## Was fällt weg oder rutscht tiefer
- Seiten, die ein Wort nur im Text führen, rutschen hinter Seiten, die so heissen.

## Selbst entschieden
- Die Reihenfolge ändert nur die Seiten (und «Name vor Aktion»); eigene Dinge (Touren, Velos, Notizen) bleiben vor den Seiten, wie Noah am 30.11.2026 entschieden hat, und das Material bleibt eingeklappt.
- Eine Seite kann mehrere Namen haben; gilt der erste Treffer, steht er vorn, alles andere bleibt in der alten Reihenfolge (stabil).
- Neue Testdatei `tests/suche-genau.test.js` (jede Seite findet sich unter ihrem Namen an erster Stelle); kein Test gelockert.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- keine neuen (Noahs «1a» steht im Auftrag)

## Stand im Plan (roadmap.md / vorhaben.md)
- Suche und Finden: kleine Nacharbeit; nichts im Plan ändert sich.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Suche öffnen, «Training» tippen: die Seite «Training» steht zuerst unter den Seiten.
2. «Plan anpassen» tippen und Enter drücken: der Wochenplan öffnet sich.
3. «Tourenbuch» tippen und Enter drücken: das Tourenbuch öffnet sich, nicht eine andere Seite.
