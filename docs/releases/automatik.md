# Bausteine nur Bausteine, Regeln unter «Automatik», Suche ordnet die Vorlagen (Packvorlagen auffindbar, Schritt 5)

Auftrag: Noah 19.12.2026 Karte «Ja, so umsetzen», Schritt 5 «Bausteine-Seite entschlacken, Regeln in den Chip «Automatik», Suche ordnen», Thread «Packvorlagen einfach auffindbar machen».

## Was ist neu
- Unter Vorlagen gibt es den Chip «Automatik» (`#/blocks/automatik`, Reihenfolge der Chips: Vorlagen, Bausteine, Automatik, Taschen). Dort steht, wann ein Baustein von selbst als Vorschlag kommt: «Je nach Lage», «Baden», «Nacht und Stufen» (Gut schlafen, Zwei Nächte und die Stufen von Kochen, Laden, Erste Hilfe, Hygiene), «Deine eigenen Bausteine» mit ihrer Regel, oben die Frage «Soll die Regel bleiben?» bzw. der Satz zur Regel mit Ende, rechts «Woher die App die Lage kennt» und «So sieht es in Packen aus».
- Bausteine zeigt nur noch die Bausteine: eine Spalte (so breit wie vorher die linke), jede Zeile mit Teilen und Gewicht, ohne «kommt mit: …», ohne «noch von Hand», die Stufen-Chips ohne Regel. Unter «Je nach Lage» führt eine Zeile «Wann ein Baustein von selbst kommt: Automatik ›» weiter.
- «Regeln ändern» und «Regel ändern» in Packen, die Links der Seite «Wie die App entscheidet» und «Warum ist das dabei?» bei einer Regel führen nach Automatik («Unter Automatik ändern»).
- Suche: «Vorlage», «Vorlagen», «Set», «Sets», «Packset» zeigen zuerst Vorlagen, Neue Vorlage, Bausteine, Automatik; «Baustein» zuerst Bausteine, dann Automatik und die Vorlagen; «Automatik» und «Regel» zuerst Automatik. Seiten, die das Wort nur erwähnen (Meditation), und die Funktionen der Notiz-Vorlagen, der Eingabe-Vorlagen, der Teile-Vorlage, des Tennis-Flyers und «Ohne Ende» fallen bei diesen nackten Wörtern weg (`src/lib/suche/vorlagenfamilie.js`).

## Was fällt weg oder rutscht tiefer
- Von Bausteine rutschen die Regel-Zeilen, die zwei Kästen rechts und der Satz «Regel mit Ende» nach Automatik. Nichts wird gelöscht.
- In der Suche verschwinden bei «Vorlage» die Notiz-Vorlagen («Vorlagen auswählen»); mit einem zweiten Wort («Notiz Vorlage») kommen sie wie bisher.

## Selbst entschieden
- Selbsterklärend-Prüfung: Bausteine erklärt sich mit Teilen und Gewicht, Automatik mit einem Satz unter dem Titel und dem «?»; beide Seiten sind kürzer als die alte; nichts Neues steht über dem Inhalt.
- Automatik ist dieselbe Seite mit anderem Inhalt (keine neue Datei), ein Tipp auf einen Baustein öffnet auf beiden dasselbe Fenster (Teile, Regel, Name).
- «Baustein» behält den genauen Namen zuerst («Der genaue Name gewinnt», 12.12.2026).
- Die eigene Regel eines eigenen Bausteins bleibt auch in seinem zugeklappten Feld unter Bausteine, wo man ihn anlegt.
- Keine neue Funktion im Katalog: «Regel mit Ende» und «Eigene Regeln» zeigen jetzt auf Automatik.

## Entscheide (eigene Datei `docs/decisions/automatik.md`)
- 19.12.2026: Noah «Ja, so umsetzen» (Schritt 5 ohne eigenes Ja).

## Stand im Plan (roadmap.md / vorhaben.md)
- Nichts geändert. Offen aus dem Vorschlag: im Editor nur die zur Sportart passenden Bausteine.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Velos und Material › Vorlagen › Bausteine: keine «kommt mit»-Zeilen, unter «Je nach Lage» «Automatik ›» antippen.
2. Unter Automatik «Kälte» antippen: das Regel-Fenster öffnet sich. Dann in der Suche «Vorlage» tippen: Vorlagen, Neue Vorlage, Bausteine, Automatik stehen zuerst.
