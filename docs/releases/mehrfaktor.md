# Mehrfaktor mit Verzögerung

Auftrag: Noah «5c» 29.12.2026 (Thread «Erholungsnote und Langzeit-Analysen bauen», Idee 5 der Analysen-Liste)

## Was ist neu
- Ich › Zusammenhänge schaut jetzt auch, was sich erst zwei oder drei Tage später zeigt («Zwei Tage nach einem strengen Tag war deine Erholungsnote im Schnitt …»), für Fahrt-km, Aktivzonenminuten und strenge Tage.
- Zwei Dinge zusammen: «strenger Tag und eine Nacht unter 6 Stunden» und «Nacht ab 7 Stunden und eine Stunde draussen».
- Alles Neue zeigt sich nur nach einer strengen Prüfung (30 Tage, klarer Zusammenhang, gleiche Richtung in beiden Hälften, zusammen besser als jedes allein). Ein Absatz unter «Ebenfalls verglichen» sagt das.
- Rechnung: `guard`, `COMBOS`, `comboSeries` in `src/lib/erkenntnisse.js`, Worte in `src/lib/erkenntnisse/words.js`.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Nur zwei Kombinationen und sechs verzögerte Paare, damit der Zufall wenig Chancen hat; weitere nur nach deiner Frage.
- Keine neue Seite und kein neuer Block: die Sätze stehen unter «Alles, was zusammenhängt», der Hinweis unter «Ebenfalls verglichen» (Content first).
- Kein neuer Name in `docs/namen.md`, keine neue Funktion in `features.js`; Absprung, «Gut zu wissen» und leerer Zustand sind die der Seite Zusammenhänge.
- Zahlen-Wächter: keine neue Zahl, die an mehreren Orten steht.

## Entscheide (eigene Datei `docs/decisions/mehrfaktor.md`)
- 29.12.2026: feste Prüfung für jedes neue Paar; nur zwei Kombinationen; Verzögerung nur gegen die Erholungsnote.

## Stand im Plan (roadmap.md / vorhaben.md)
- Analysen-Liste Idee 5: gebaut; Paket B damit fertig.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ich › Zusammenhänge öffnen, unter «Ebenfalls verglichen» den Absatz mit der strengen Prüfung finden.
2. Mit genug Daten kann ein Satz «Zwei Tage nach …» oder mit zwei Dingen zusammen erscheinen; fehlt er, ist das gewollt (nichts bestand die Prüfung).
